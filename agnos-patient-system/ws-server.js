const { WebSocketServer } = require("ws");
const crypto = require("crypto");

function initWebSocketServer() {

    // --- State ---
    const patients = new Map();
    const staffClients = new Set();
    const IDLE_TIMEOUT_MS = 30_000;

    // --- Helpers ---
    function broadcastToStaff(message) {
        const payload = JSON.stringify(message);
        for (const ws of staffClients) {
            if (ws.readyState === 1) ws.send(payload);
        }
    }

    function getAllPatientsSnapshot() {
        const list = [];
        for (const [id, p] of patients.entries()) {
            list.push({ patientId: id, data: p.data, status: p.status });
        }
        return list;
    }

    function markIdle(patientId) {
        const p = patients.get(patientId);
        if (p && p.status === "filling") {
            p.status = "inactive";
            broadcastToStaff({
                type: "patientStatus",
                patientId,
                status: "inactive",
                data: p.data,
            });
        }
    }

    const wss = new WebSocketServer({ noServer: true });


    wss.on("connection", (ws, req) => {
        const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
        const role = url.searchParams.get("role");

        if (role === "staff") {
            staffClients.add(ws);
            ws.send(JSON.stringify({ type: "snapshot", patients: getAllPatientsSnapshot() }));
            ws.on("close", () => staffClients.delete(ws));
            return;
        }

        if (role === "patient") {
            // --- Patient connection ---

            const patientId = crypto.randomUUID();
            const patient = {
                ws,
                data: {},
                status: "filling",
                lastActivity: Date.now(),
            };
            patients.set(patientId, patient);

            ws.send(JSON.stringify({ type: "welcome", patientId }));

            broadcastToStaff({
                type: "patientConnected",
                patientId,
                data: {},
                status: "filling",
            });

            let idleTimer = setTimeout(() => markIdle(patientId), IDLE_TIMEOUT_MS);

            ws.on("message", (raw) => {
                let msg;
                try {
                    msg = JSON.parse(raw);
                } catch {
                    return;
                }

                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => markIdle(patientId), IDLE_TIMEOUT_MS);
                patient.lastActivity = Date.now();

                if (msg.type === "formUpdate") {
                    patient.data = { ...patient.data, ...msg.data };
                    if (patient.status !== "submitted") patient.status = "filling";
                    broadcastToStaff({
                        type: "patientUpdate",
                        patientId,
                        data: patient.data,
                        status: patient.status,
                        changedFields: Object.keys(msg.data),
                    });
                }

                if (msg.type === "formSubmit") {
                    patient.data = { ...patient.data, ...msg.data };
                    patient.status = "submitted";
                    broadcastToStaff({
                        type: "patientSubmitted",
                        patientId,
                        data: patient.data,
                        status: "submitted",
                    });
                }
            });

            ws.on("close", () => {
                clearTimeout(idleTimer);
                const p = patients.get(patientId);
                if (p) {
                    if (p.status !== "submitted") {
                        p.status = "disconnected";
                        broadcastToStaff({
                            type: "patientDisconnected",
                            patientId,
                            data: p.data,
                            status: "disconnected",
                        });
                    }

                    setTimeout(() => {
                        const currentP = patients.get(patientId);
                        if (currentP && (currentP.status === "disconnected" || currentP.status === "inactive")) {
                            patients.delete(patientId);
                            broadcastToStaff({ type: "patientRemoved", patientId });
                        }
                    }, 5 * 60 * 1000);
                }
            });
        } else {
            ws.close(1008, "Invalid role");
        }
    });

    console.log(`> WebSocket Server initialized`);
    return wss;
}

module.exports = { initWebSocketServer };

