import React, { useEffect, useRef } from 'react';
import { Alert, Severity, AlertStatus } from '../types';

interface AudioControllerProps {
    alerts: Alert[];
    isMuted: boolean;
}

const AudioController: React.FC<AudioControllerProps> = ({ alerts, isMuted }) => {
    const lastPlayedAlertIdRef = useRef<string | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Initialize Audio Context on first user interaction or mount
    useEffect(() => {
        const initAudio = () => {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
            if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
        };

        const handleInteraction = () => initAudio();
        window.addEventListener('click', handleInteraction);
        return () => window.removeEventListener('click', handleInteraction);
    }, []);

    useEffect(() => {
        if (isMuted || alerts.length === 0) return;

        // Get the most recent new alert
        const latestAlert = alerts[0]; // Assuming alerts are sorted new-first

        // Only play if it's a NEW alert and we haven't played it yet
        if (latestAlert.status === AlertStatus.NEW && latestAlert.id !== lastPlayedAlertIdRef.current) {

            switch (latestAlert.severity) {
                case Severity.CRITICAL:
                case Severity.HIGH:
                    playBeepSequence(3, 880, 'square'); // 3 beeps, high pitch
                    break;
                case Severity.MEDIUM:
                    playBeepSequence(2, 660, 'triangle'); // 2 beeps, medium pitch
                    break;
                case Severity.LOW:
                    playBeepSequence(1, 440, 'sine'); // 1 beep, low pitch
                    break;
            }

            lastPlayedAlertIdRef.current = latestAlert.id;
        }
    }, [alerts, isMuted]);

    const playBeepSequence = (count: number, frequency: number, type: OscillatorType) => {
        if (!audioContextRef.current) return;
        const ctx = audioContextRef.current;
        const now = ctx.currentTime;
        const beepDuration = 0.15;
        const interval = 0.25;

        for (let i = 0; i < count; i++) {
            const startTime = now + (i * interval);

            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, startTime);

            // Attack
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.02);

            // Decay/Sustain
            gainNode.gain.setValueAtTime(0.1, startTime + beepDuration - 0.02);

            // Release
            gainNode.gain.linearRampToValueAtTime(0, startTime + beepDuration);

            oscillator.start(startTime);
            oscillator.stop(startTime + beepDuration);
        }
    };

    return null; // Logic only component
};

export default AudioController;
