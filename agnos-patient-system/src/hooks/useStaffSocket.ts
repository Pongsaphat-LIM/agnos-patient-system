"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { PatientFormData } from "./usePatientSocket";

export interface PatientRecord {
    patientId: string;
    data: PatientFormData;
    status: "filling" | "submitted" | "inactive" | "disconnected";
    changedFields?: string[];
}

interface UseStaffSocketReturn {
    isConnected: boolean;
    patients: PatientRecord[];
}

export function useStaffSocket(): UseStaffSocketReturn {
    const wsRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [patients, setPatients] = useState<PatientRecord[]>([]);
    const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const host = window.location.host;
        const ws = new WebSocket(`${protocol}//${host}?role=staff`);

        ws.onopen = () => setIsConnected(true);

        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);

                switch (msg.type) {
                    case "snapshot":
                        setPatients(
                            msg.patients.map((p: PatientRecord) => ({
                                ...p,
                                changedFields: [],
                            }))
                        );
                        break;

                    case "patientConnected":
                        setPatients((prev) => {
                            // Prevent duplicates
                            if (prev.some((p) => p.patientId === msg.patientId)) {
                                return prev;
                            }
                            return [
                                ...prev,
                                {
                                    patientId: msg.patientId,
                                    data: msg.data,
                                    status: msg.status,
                                    changedFields: [],
                                },
                            ];
                        });
                        break;

                    case "patientUpdate":
                        setPatients((prev) =>
                            prev.map((p) =>
                                p.patientId === msg.patientId
                                    ? { ...p, data: msg.data, status: msg.status, changedFields: msg.changedFields || [] }
                                    : p
                            )
                        );
                        // Clear changed highlight after 1.5s
                        setTimeout(() => {
                            setPatients((prev) =>
                                prev.map((p) =>
                                    p.patientId === msg.patientId
                                        ? { ...p, changedFields: [] }
                                        : p
                                )
                            );
                        }, 1500);
                        break;

                    case "patientSubmitted":
                        setPatients((prev) =>
                            prev.map((p) =>
                                p.patientId === msg.patientId
                                    ? { ...p, data: msg.data, status: "submitted", changedFields: [] }
                                    : p
                            )
                        );
                        break;

                    case "patientStatus":
                        setPatients((prev) =>
                            prev.map((p) =>
                                p.patientId === msg.patientId
                                    ? { ...p, status: msg.status }
                                    : p
                            )
                        );
                        break;

                    case "patientDisconnected":
                        setPatients((prev) =>
                            prev.map((p) =>
                                p.patientId === msg.patientId
                                    ? { ...p, status: "disconnected" }
                                    : p
                            )
                        );
                        break;

                    case "patientRemoved":
                        setPatients((prev) =>
                            prev.filter((p) => p.patientId !== msg.patientId)
                        );
                        break;
                }
            } catch { /* ignore */ }
        };

        ws.onclose = () => {
            setIsConnected(false);
            reconnectTimer.current = setTimeout(connect, 2000);
        };

        ws.onerror = () => ws.close();

        wsRef.current = ws;
    }, []);

    useEffect(() => {
        connect();
        return () => {
            clearTimeout(reconnectTimer.current);
            wsRef.current?.close();
        };
    }, [connect]);

    return { isConnected, patients };
}
