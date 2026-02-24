"use client";

import { useEffect, useRef, useCallback, useState } from "react";

export interface PatientFormData {
    firstName?: string;
    middleName?: string;
    lastName?: string;
    dateOfBirth?: string;
    gender?: string;
    phoneNumber?: string;
    email?: string;
    address?: string;
    preferredLanguage?: string;
    nationality?: string;
    emergencyContactName?: string;
    emergencyContactRelationship?: string;
    religion?: string;
}

interface UsePatientSocketReturn {
    isConnected: boolean;
    patientId: string | null;
    sendUpdate: (data: Partial<PatientFormData>) => void;
    sendSubmit: (data: PatientFormData) => void;
}

export function usePatientSocket(): UsePatientSocketReturn {
    const wsRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [patientId, setPatientId] = useState<string | null>(null);
    const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const host = window.location.host;
        const ws = new WebSocket(`${protocol}//${host}?role=patient`);

        ws.onopen = () => setIsConnected(true);

        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);
                if (msg.type === "welcome") {
                    setPatientId(msg.patientId);
                }
            } catch { /* ignore */ }
        };

        ws.onclose = () => {
            setIsConnected(false);
            // Auto-reconnect after 2s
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

    const sendUpdate = useCallback((data: Partial<PatientFormData>) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "formUpdate", data }));
        }
    }, []);

    const sendSubmit = useCallback((data: PatientFormData) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "formSubmit", data }));
        }
    }, []);

    return { isConnected, patientId, sendUpdate, sendSubmit };
}
