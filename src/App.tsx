import './App.css'
import React, { useState, useEffect, useMemo } from 'react';
import {
    Activity,
    AlertTriangle,
    Bell,
    CheckCircle2,
    ChevronRight,
    Clock,
    Download,
    Eye,
    EyeOff,
    FileText,
    Footprints,
    Globe,
    HeartPulse,
    Moon,
    Plus,
    Radio,
    Search,
    Shield,
    ShieldAlert,
    Sliders,
    Sparkles,
    TrendingDown,
    TrendingUp,
    UserCheck,
    Users,
    X,
} from 'lucide-react';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type Language = 'en' | 'da' | 'de';
type UserRole = 'care_worker' | 'care_manager';
type ActiveTab = 'live_shift' | 'health_trends' | 'audit_log';
type ResidentStatus = 'resting' | 'active' | 'out_of_bed' | 'fall_alert';
type FilterType = 'all' | 'needs_attention' | 'resting' | 'active';

interface CareNote {
    id: string;
    timestamp: string;
    authorRole: UserRole;
    text: string;
}

interface Resident {
    id: string;
    room: string;
    fullName: string;
    initials: string;
    age: number;
    status: ResidentStatus;
    respiration: number; // breaths per minute
    sleepScore: number; // 0-100%
    gaitStability: number; // 0-100%
    gaitDelta7d: number; // percentage change over 7 days
    lastMovement: string;
    preventiveRisk: boolean;
    aiInsight: {
        en: string;
        da: string;
        de: string;
    };
    history7d: {
        days: string[];
        sleep: number[];
        respiration: number[];
        gait: number[];
    };
    notes: CareNote[];
}

interface ActiveAlert {
    id: string;
    residentId: string;
    room: string;
    type: 'fall_detected' | 'unusual_bed_exit';
    triggeredAt: number; // epoch ms
    acknowledged: boolean;
    acknowledgedBy?: UserRole;
}

interface AuditEntry {
    id: string;
    timestamp: string;
    actorRole: UserRole;
    action: 'ALERT_TRIGGERED' | 'ALERT_ACKNOWLEDGED' | 'ALERT_RESOLVED' | 'PRIVACY_TOGGLE' | 'CARE_NOTE' | 'REPORT_EXPORT' | 'THRESHOLD_UPDATE';
    target: string;
    details: string;
}

// ============================================================================
// LOCALIZATION DICTIONARY (EN / DA / DE)
// ============================================================================

const TRANSLATIONS: Record<Language, Record<string, string>> = {
    en: {
        brandSubtitle: 'Ambient Care OS',
        liveSensors: 'Live • 8 Ambient Sensors',
        tabLiveShift: 'Live Shift',
        tabHealthTrends: 'Health Trends',
        tabAuditLog: 'Audit Log',
        roleCareWorker: 'Care Worker',
        roleCareManager: 'Care Manager',
        privacyMode: 'Privacy Mode',
        privacyOn: 'GDPR Masked',
        privacyOff: 'Full Names',
        simulateFall: 'Simulate Fall Alert',
        alertFallDetected: 'Fall Detected',
        alertBedExit: 'Unusual Bed Exit',
        elapsedTime: 'Elapsed',
        acknowledgeRespond: 'Acknowledge & Respond',
        acknowledgedResponding: 'Responding...',
        markResolved: 'Mark Resolved',
        kpiActiveAlerts: 'Active Alerts',
        kpiResting: 'Residents Resting',
        kpiElevatedRisk: 'Elevated Fall Risk',
        kpiAvgResponse: 'Avg Response Time',
        filterAll: 'All Rooms',
        filterAttention: 'Needs Attention',
        filterResting: 'Resting',
        filterActive: 'Active',
        searchPlaceholder: 'Search room or resident...',
        statusResting: 'Resting',
        statusActive: 'Active',
        statusOutOfBed: 'Out of Bed',
        statusFallAlert: 'Fall Alert',
        metricRespiration: 'Respiration',
        metricSleep: 'Sleep Score',
        metricGait: 'Gait Stability',
        bpm: 'bpm',
        lastMovement: 'Last movement',
        aiRiskBadge: 'AI Preventive Risk',
        roomPrefix: 'Room',
        modal7DayTrends: '7-Day Ambient Health Trends',
        modalAiInsight: 'AI Preventive Care Insight',
        modalCareNotes: 'Shift Care Notes & Timeline',
        modalAddNotePlaceholder: 'Add a quick clinical observation or intervention note...',
        modalAddNoteBtn: 'Log Note',
        trendsTitle: 'Facility Health & Fall Prevention Analytics',
        trendsSubtitle: 'Long-term ambient sensor telemetry across all 8 resident rooms.',
        exportCsv: 'Export Clinical Report (CSV)',
        thresholdsBtn: 'Alert Thresholds',
        managerOnlyHint: 'Switch to Care Manager role to export reports or edit sensor thresholds.',
        weeklySleepAvg: 'Weekly Facility Sleep Quality',
        fallPreventionScore: 'Preventive Intervention Rate',
        highRiskRanking: 'High-Risk Residents (Ranked by 7-Day Gait Decline)',
        colResident: 'Resident',
        colGaitCurrent: 'Current Gait',
        colGaitTrend: '7-Day Trend',
        colSleep: 'Sleep Avg',
        colAction: 'Action',
        inspectBtn: 'Inspect',
        auditTitle: 'Health Data Audit Log',
        auditSubtitle: 'Immutable, GDPR-compliant record of alert responses, privacy toggles, and clinical notes.',
        colTimestamp: 'Timestamp',
        colRole: 'Role',
        colEvent: 'Event',
        colTarget: 'Target',
        colDetails: 'Details',
        thresholdsModalTitle: 'Ambient Sensor Alert Thresholds',
        thresholdsSave: 'Save Guardrails',
        noResults: 'No resident rooms match your current filter.',
    },
    da: {
        brandSubtitle: 'Ambient Care OS',
        liveSensors: 'Live • 8 Ambient Sensorer',
        tabLiveShift: 'Vagtoversigt',
        tabHealthTrends: 'Sundhedsanalyse',
        tabAuditLog: 'Adgangslog',
        roleCareWorker: 'Plejer',
        roleCareManager: 'Afdelingsleder',
        privacyMode: 'Privatlivstilstand',
        privacyOn: 'GDPR Maskeret',
        privacyOff: 'Fulde Navne',
        simulateFall: 'Simulér Faldalarm',
        alertFallDetected: 'Fald Registreret',
        alertBedExit: 'Usædvanlig Sengeforladelse',
        elapsedTime: 'Forløbet',
        acknowledgeRespond: 'Kvittér & Reagér',
        acknowledgedResponding: 'På vej...',
        markResolved: 'Markér Løst',
        kpiActiveAlerts: 'Aktive Alarmer',
        kpiResting: 'Beboere i Hvile',
        kpiElevatedRisk: 'Forhøjet Faldrisiko',
        kpiAvgResponse: 'Gns. Responstid',
        filterAll: 'Alle Stuer',
        filterAttention: 'Kræver Fokus',
        filterResting: 'I Hvile',
        filterActive: 'Aktiv',
        searchPlaceholder: 'Søg stue eller beboer...',
        statusResting: 'I Hvile',
        statusActive: 'Aktiv',
        statusOutOfBed: 'Ude af Seng',
        statusFallAlert: 'Faldalarm',
        metricRespiration: 'Respiration',
        metricSleep: 'Søvnscore',
        metricGait: 'Gangstabilitet',
        bpm: 'vejrtr./m',
        lastMovement: 'Seneste bevægelse',
        aiRiskBadge: 'AI Forebyggelsesrisiko',
        roomPrefix: 'Stue',
        modal7DayTrends: '7-Dages Ambient Sundhedstrends',
        modalAiInsight: 'AI Forebyggende Indsigt',
        modalCareNotes: 'Vagtnotater & Tidslinje',
        modalAddNotePlaceholder: 'Tilføj en klinisk observation eller indsats...',
        modalAddNoteBtn: 'Gem Notat',
        trendsTitle: 'Afdelingens Sundheds- & Faldforebyggelse',
        trendsSubtitle: 'Langsigtet sensortelemetri på tværs af alle 8 beboerstuer.',
        exportCsv: 'Eksportér Rapport (CSV)',
        thresholdsBtn: 'Alarmgrænser',
        managerOnlyHint: 'Skift til Afdelingsleder for at eksportere rapporter eller ændre alarmgrænser.',
        weeklySleepAvg: 'Ugentlig Søvnkvalitet (Afdeling)',
        fallPreventionScore: 'Forebyggende Indsatsrate',
        highRiskRanking: 'Beboere i Høj Risiko (Rangeret efter 7-dages gangfald)',
        colResident: 'Beboer',
        colGaitCurrent: 'Aktuel Gang',
        colGaitTrend: '7-Dages Trend',
        colSleep: 'Søvn Gns.',
        colAction: 'Handling',
        inspectBtn: 'Åbn',
        auditTitle: 'Adgangs- & Hændelseslog',
        auditSubtitle: 'Sporbar, GDPR-sikret log over alarmhåndtering, privatlivstilstand og vagtnotater.',
        colTimestamp: 'Tidspunkt',
        colRole: 'Rolle',
        colEvent: 'Hændelse',
        colTarget: 'Mål',
        colDetails: 'Detaljer',
        thresholdsModalTitle: 'Sensor Alarmgrænser',
        thresholdsSave: 'Gem Indstillinger',
        noResults: 'Ingen stuer matcher dit filter.',
    },
    de: {
        brandSubtitle: 'Ambient Care OS',
        liveSensors: 'Live • 8 Raum-Sensoren',
        tabLiveShift: 'Schichtübersicht',
        tabHealthTrends: 'Gesundheitstrends',
        tabAuditLog: 'Prüfprotokoll',
        roleCareWorker: 'Pflegekraft',
        roleCareManager: 'Pflegedienstleitung',
        privacyMode: 'Datenschutzmodus',
        privacyOn: 'DSGVO Maskiert',
        privacyOff: 'Klarnamen',
        simulateFall: 'Sturzalarm Simulieren',
        alertFallDetected: 'Sturz Erkannt',
        alertBedExit: 'Ungewöhnlicher Bettausstieg',
        elapsedTime: 'Vergangen',
        acknowledgeRespond: 'Bestätigen & Helfen',
        acknowledgedResponding: 'Unterwegs...',
        markResolved: 'Als Gelöst Markieren',
        kpiActiveAlerts: 'Aktive Alarme',
        kpiResting: 'Ruhende Bewohner',
        kpiElevatedRisk: 'Erhöhtes Sturzrisiko',
        kpiAvgResponse: 'Ø Reaktionszeit',
        filterAll: 'Alle Zimmer',
        filterAttention: 'Aufmerksamkeit',
        filterResting: 'Ruhend',
        filterActive: 'Aktiv',
        searchPlaceholder: 'Zimmer oder Bewohner suchen...',
        statusResting: 'Ruhend',
        statusActive: 'Aktiv',
        statusOutOfBed: 'Aus dem Bett',
        statusFallAlert: 'Sturzalarm',
        metricRespiration: 'Atmung',
        metricSleep: 'Schlafwert',
        metricGait: 'Gangstabilität',
        bpm: 'Atemz./m',
        lastMovement: 'Letzte Bewegung',
        aiRiskBadge: 'KI-Präventionsrisiko',
        roomPrefix: 'Zimmer',
        modal7DayTrends: '7-Tage-Gesundheitstrends',
        modalAiInsight: 'KI-Präventionsempfehlung',
        modalCareNotes: 'Pflegenotizen & Verlauf',
        modalAddNotePlaceholder: 'Klinische Beobachtung oder Maßnahme erfassen...',
        modalAddNoteBtn: 'Notiz Speichern',
        trendsTitle: 'Einrichtungsweite Sturzprävention & Analyse',
        trendsSubtitle: 'Langfristige Sensordaten über alle 8 Bewohnerzimmer hinweg.',
        exportCsv: 'Bericht Exportieren (CSV)',
        thresholdsBtn: 'Schwellenwerte',
        managerOnlyHint: 'Wechseln Sie zur Pflegedienstleitung für Exporte und Schwellenwerte.',
        weeklySleepAvg: 'Wöchentliche Schlafqualität',
        fallPreventionScore: 'Präventionsrate',
        highRiskRanking: 'Hochrisiko-Bewohner (nach 7-Tage-Gangrückgang)',
        colResident: 'Bewohner',
        colGaitCurrent: 'Akt. Gang',
        colGaitTrend: '7-Tage-Trend',
        colSleep: 'Ø Schlaf',
        colAction: 'Aktion',
        inspectBtn: 'Prüfen',
        auditTitle: 'Gesundheitsdaten-Prüfprotokoll',
        auditSubtitle: 'Revisionssicheres DSGVO-Protokoll aller Alarme, Datenschutz-Umschaltungen und Notizen.',
        colTimestamp: 'Zeitstempel',
        colRole: 'Rolle',
        colEvent: 'Ereignis',
        colTarget: 'Ziel',
        colDetails: 'Details',
        thresholdsModalTitle: 'Sensor-Alarmschwellenwerte',
        thresholdsSave: 'Speichern',
        noResults: 'Keine Zimmer entsprechen dem aktuellen Filter.',
    },
};

// ============================================================================
// INITIAL REALISTIC CLINICAL DATA (8 ROOMS)
// ============================================================================

const INITIAL_RESIDENTS: Resident[] = [
    {
        id: 'res-101',
        room: '101',
        fullName: 'Kirsten Lindholm',
        initials: 'K. L.',
        age: 84,
        status: 'resting',
        respiration: 15,
        sleepScore: 88,
        gaitStability: 91,
        gaitDelta7d: 2,
        lastMovement: '12m ago',
        preventiveRisk: false,
        aiInsight: {
            en: 'Consistent sleep architecture and stable gait cadence. No preventive intervention required.',
            da: 'Stabil søvnrytme og sikker gangfunktion. Ingen forebyggende indsats nødvendig.',
            de: 'Stabile Schlafarchitektur und sicheres Gangbild. Keine präventive Maßnahme erforderlich.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [85, 86, 84, 89, 87, 90, 88],
            respiration: [15, 15, 16, 15, 14, 15, 15],
            gait: [89, 90, 89, 91, 90, 91, 91],
        },
        notes: [
            {
                id: 'n-101-1',
                timestamp: '08:15',
                authorRole: 'care_worker',
                text: 'Completed morning walk in the courtyard with good balance.',
            },
        ],
    },
    {
        id: 'res-102',
        room: '102',
        fullName: 'Henrik Møller',
        initials: 'H. M.',
        age: 89,
        status: 'active',
        respiration: 18,
        sleepScore: 62,
        gaitStability: 68,
        gaitDelta7d: -14,
        lastMovement: 'Just now',
        preventiveRisk: true,
        aiInsight: {
            en: 'Gait stability decreased 14% over 5 days alongside fragmented sleep. Recommend physiotherapist check and hydration review.',
            da: 'Gangstabiliteten er faldet 14% over 5 dage med urolig søvn. Anbefaler fysioterapeutisk vurdering og væsketjek.',
            de: 'Gangstabilität in 5 Tagen um 14% gesunken, begleitet von unruhigem Schlaf. Physiotherapie-Check empfohlen.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [76, 74, 70, 68, 65, 63, 62],
            respiration: [16, 16, 17, 17, 18, 18, 18],
            gait: [82, 81, 78, 75, 72, 70, 68],
        },
        notes: [
            {
                id: 'n-102-1',
                timestamp: '09:40',
                authorRole: 'care_manager',
                text: 'Flagged for physiotherapist review on Thursday based on ambient gait trend.',
            },
        ],
    },
    {
        id: 'res-103',
        room: '103',
        fullName: 'Ingrid Solberg',
        initials: 'I. S.',
        age: 81,
        status: 'resting',
        respiration: 14,
        sleepScore: 92,
        gaitStability: 94,
        gaitDelta7d: 1,
        lastMovement: '24m ago',
        preventiveRisk: false,
        aiInsight: {
            en: 'Optimal resting respiration and high sleep efficiency. Low fall risk profile.',
            da: 'Optimal hvilerespiration og høj søvnkvalitet. Lav faldrisikoprofil.',
            de: 'Optimale Ruheatmung und hohe Schlafeffizienz. Geringes Sturzrisikoprofil.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [90, 91, 89, 93, 92, 91, 92],
            respiration: [14, 14, 14, 15, 14, 14, 14],
            gait: [93, 93, 94, 94, 93, 94, 94],
        },
        notes: [],
    },
    {
        id: 'res-104',
        room: '104',
        fullName: 'Erik Nørgaard',
        initials: 'E. N.',
        age: 87,
        status: 'out_of_bed',
        respiration: 21,
        sleepScore: 54,
        gaitStability: 64,
        gaitDelta7d: -11,
        lastMovement: '1m ago',
        preventiveRisk: true,
        aiInsight: {
            en: '3 nocturnal bed exits detected in the past 48h with elevated respiration (+3 bpm). Consider UTI screening.',
            da: '3 natlige sengeforladelser de sidste 48 timer med forhøjet respiration (+3/min). Overvej UVI-screening.',
            de: '3 nächtliche Bettausstiege in 48 Std. mit erhöhter Atmung (+3/Min). Harnwegsinfekt-Screening erwägen.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [71, 69, 66, 61, 58, 55, 54],
            respiration: [17, 17, 18, 19, 20, 20, 21],
            gait: [75, 74, 72, 70, 68, 66, 64],
        },
        notes: [
            {
                id: 'n-104-1',
                timestamp: '06:20',
                authorRole: 'care_worker',
                text: 'Assisted back to bed at 03:15; seemed slightly disoriented.',
            },
        ],
    },
    {
        id: 'res-105',
        room: '105',
        fullName: 'Margrethe Holm',
        initials: 'M. H.',
        age: 79,
        status: 'active',
        respiration: 16,
        sleepScore: 81,
        gaitStability: 86,
        gaitDelta7d: 0,
        lastMovement: '2m ago',
        preventiveRisk: false,
        aiInsight: {
            en: 'Healthy daytime activity levels and steady stride symmetry.',
            da: 'Sundt aktivitetsniveau i dagtimerne og stabil skridtsymmetri.',
            de: 'Gesundes Aktivitätsniveau tagsüber und gleichmäßige Schrittsymmetrie.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [80, 82, 79, 81, 83, 80, 81],
            respiration: [16, 16, 15, 16, 16, 16, 16],
            gait: [86, 85, 86, 87, 86, 86, 86],
        },
        notes: [],
    },
    {
        id: 'res-106',
        room: '106',
        fullName: 'Søren Vestergaard',
        initials: 'S. V.',
        age: 91,
        status: 'resting',
        respiration: 19,
        sleepScore: 67,
        gaitStability: 71,
        gaitDelta7d: -8,
        lastMovement: '8m ago',
        preventiveRisk: true,
        aiInsight: {
            en: 'Gradual gait speed reduction (-8% over 7 days). Recommend checking footwear and room lighting.',
            da: 'Gradvis nedsat ganghastighed (-8% over 7 dage). Anbefaler tjek af fodtøj og belysning på stuen.',
            de: 'Allmähliche Abnahme der Gehgeschwindigkeit (-8% in 7 Tagen). Schuhwerk und Raumbeleuchtung prüfen.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [74, 72, 71, 70, 69, 68, 67],
            respiration: [17, 18, 18, 18, 19, 19, 19],
            gait: [79, 78, 77, 75, 74, 72, 71],
        },
        notes: [],
    },
    {
        id: 'res-107',
        room: '107',
        fullName: 'Bodil Kjeldsen',
        initials: 'B. K.',
        age: 83,
        status: 'resting',
        respiration: 15,
        sleepScore: 85,
        gaitStability: 89,
        gaitDelta7d: 3,
        lastMovement: '19m ago',
        preventiveRisk: false,
        aiInsight: {
            en: 'Positive recovery trend following medication adjustment. Gait stability improved +3%.',
            da: 'Positiv bedring efter medicinjustering. Gangstabilitet forbedret med +3%.',
            de: 'Positiver Erholungstrend nach Medikationsanpassung. Gangstabilität um +3% verbessert.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [78, 80, 81, 82, 84, 85, 85],
            respiration: [16, 16, 15, 15, 15, 15, 15],
            gait: [86, 86, 87, 87, 88, 89, 89],
        },
        notes: [],
    },
    {
        id: 'res-108',
        room: '108',
        fullName: 'Poul-Erik Dam',
        initials: 'P. D.',
        age: 86,
        status: 'active',
        respiration: 16,
        sleepScore: 79,
        gaitStability: 83,
        gaitDelta7d: -1,
        lastMovement: '4m ago',
        preventiveRisk: false,
        aiInsight: {
            en: 'All ambient vitals within normal baseline range.',
            da: 'Alle sensormålinger ligger inden for normalområdet.',
            de: 'Alle Raum-Vitalwerte im normalen Referenzbereich.',
        },
        history7d: {
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            sleep: [78, 80, 79, 77, 80, 79, 79],
            respiration: [16, 16, 16, 17, 16, 16, 16],
            gait: [84, 84, 83, 83, 84, 83, 83],
        },
        notes: [],
    },
];

const INITIAL_AUDIT_LOG: AuditEntry[] = [
    {
        id: 'aud-1',
        timestamp: '09:40:12',
        actorRole: 'care_manager',
        action: 'CARE_NOTE',
        target: 'Room 102',
        details: 'Flagged resident for physiotherapist review based on 7-day gait decline.',
    },
    {
        id: 'aud-2',
        timestamp: '08:15:04',
        actorRole: 'care_worker',
        action: 'CARE_NOTE',
        target: 'Room 101',
        details: 'Logged morning mobility observation.',
    },
    {
        id: 'aud-3',
        timestamp: '06:22:48',
        actorRole: 'care_worker',
        action: 'ALERT_RESOLVED',
        target: 'Room 104',
        details: 'Unusual bed exit resolved in 38s. Resident safely assisted.',
    },
];

// ============================================================================
// HELPER COMPONENTS: INTERACTIVE SVG TREND CHART
// ============================================================================

interface MiniTrendChartProps {
    title: string;
    unit: string;
    data: number[];
    days: string[];
    colorHex: string;
    minVal: number;
    maxVal: number;
}

const MiniTrendChart: React.FC<MiniTrendChartProps> = ({
    title,
    unit,
    data,
    days,
    colorHex,
    minVal,
    maxVal,
}) => {
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
    const width = 260;
    const height = 96;
    const padX = 16;
    const padY = 14;

    const points = data.map((val, idx) => {
        const x = padX + (idx / (data.length - 1)) * (width - padX * 2);
        const clamped = Math.max(minVal, Math.min(maxVal, val));
        const y = height - padY - ((clamped - minVal) / (maxVal - minVal || 1)) * (height - padY * 2);
        return { x, y, val, day: days[idx] };
    });

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

    const currentVal = hoveredIdx !== null ? points[hoveredIdx].val : data[data.length - 1];
    const currentLabel = hoveredIdx !== null ? points[hoveredIdx].day : 'Today';

    return (
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">{title}</span>
                <div className="text-right">
                    <span className="text-sm font-semibold text-slate-900 tabular-nums">
                        {currentVal}
                        {unit}
                    </span>
                    <span className="ml-1.5 text-[11px] text-slate-400">{currentLabel}</span>
                </div>
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
                <defs>
                    <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={colorHex} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={colorHex} stopOpacity="0.0" />
                    </linearGradient>
                </defs>
                {/* Subtle horizontal guide lines */}
                <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#e2e8f0" strokeWidth="1" />

                {/* Area fill */}
                <path d={areaD} fill={`url(#grad-${title.replace(/\s+/g, '')})`} />

                {/* Trend line */}
                <path d={pathD} fill="none" stroke={colorHex} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

                {/* Interactive nodes */}
                {points.map((p, idx) => (
                    <g
                        key={p.day}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                    >
                        <circle cx={p.x} cy={p.y} r="10" fill="transparent" />
                        <circle
                            cx={p.x}
                            cy={p.y}
                            r={hoveredIdx === idx ? 4.5 : 3}
                            fill="#ffffff"
                            stroke={colorHex}
                            strokeWidth="2"
                        />
                    </g>
                ))}
            </svg>
            <div className="flex justify-between px-2 mt-1">
                {days.map((d, i) => (
                    <span
                        key={d}
                        className={`text-[10px] ${hoveredIdx === i ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}
                    >
                        {d}
                    </span>
                ))}
            </div>
        </div>
    );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
    // Core UI State
    const [lang, setLang] = useState<Language>('en');
    const [role, setRole] = useState<UserRole>('care_worker');
    const [activeTab, setActiveTab] = useState<ActiveTab>('live_shift');
    const [privacyMode, setPrivacyMode] = useState<boolean>(false);

    // Clinical Data State
    const [residents, setResidents] = useState<Resident[]>(INITIAL_RESIDENTS);
    const [activeAlert, setActiveAlert] = useState<ActiveAlert | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
    const [avgResponseSec, setAvgResponseSec] = useState<number>(42);
    const [auditLog, setAuditLog] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);

    // Filters & Selection
    const [statusFilter, setStatusFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);
    const [newNoteText, setNewNoteText] = useState<string>('');

    // Care Manager Thresholds Modal
    const [showThresholdsModal, setShowThresholdsModal] = useState<boolean>(false);
    const [gaitAlertThreshold, setGaitAlertThreshold] = useState<number>(72);
    const [respAlertThreshold, setRespAlertThreshold] = useState<number>(22);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const t = TRANSLATIONS[lang];

    // Helper: Format current time HH:MM:SS
    const getTimestamp = () => {
        const now = new Date();
        return now.toTimeString().split(' ')[0];
    };

    // Helper: Display resident name respecting GDPR Privacy Mode
    const formatResidentName = (res: Resident) => {
        if (privacyMode) {
            return `${res.initials} • ${t.roomPrefix} ${res.room}`;
        }
        return res.fullName;
    };

    // Helper: Append entry to Audit Log
    const addAuditEntry = (
        action: AuditEntry['action'],
        target: string,
        details: string,
        actor: UserRole = role
    ) => {
        const entry: AuditEntry = {
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: getTimestamp(),
            actorRole: actor,
            action,
            target,
            details,
        };
        setAuditLog((prev) => [entry, ...prev]);
    };

    // Helper: Subtle non-blocking toast notification
    const triggerToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3200);
    };

    // --------------------------------------------------------------------------
    // LIVE SENSOR SIMULATION (Subtle respiration ticks every 3.5s)
    // --------------------------------------------------------------------------
    useEffect(() => {
        const interval = setInterval(() => {
            setResidents((prev) =>
                prev.map((res) => {
                    // Only gently fluctuate ~35% of rooms per tick for realism
                    if (Math.random() > 0.35) return res;
                    const delta = Math.random() > 0.5 ? 1 : -1;
                    const nextResp = Math.max(12, Math.min(24, res.respiration + delta));
                    return { ...res, respiration: nextResp };
                })
            );
        }, 3500);
        return () => clearInterval(interval);
    }, []);

    // --------------------------------------------------------------------------
    // ACTIVE ALERT ELAPSED TIMER (1s interval)
    // --------------------------------------------------------------------------
    useEffect(() => {
        if (!activeAlert) {
            setElapsedSeconds(0);
            return;
        }
        const timer = setInterval(() => {
            setElapsedSeconds(Math.floor((Date.now() - activeAlert.triggeredAt) / 1000));
        }, 1000);
        return () => clearInterval(timer);
    }, [activeAlert]);

    const formatElapsed = (sec: number) => {
        const mins = Math.floor(sec / 60)
            .toString()
            .padStart(2, '0');
        const rem = (sec % 60).toString().padStart(2, '0');
        return `${mins}:${rem}`;
    };

    // --------------------------------------------------------------------------
    // INTERACTIVE ACTIONS
    // --------------------------------------------------------------------------

    const handleTogglePrivacy = () => {
        const nextState = !privacyMode;
        setPrivacyMode(nextState);
        addAuditEntry(
            'PRIVACY_TOGGLE',
            'System Display',
            nextState ? 'Enabled GDPR Privacy Mode (Names masked to initials)' : 'Disabled GDPR Privacy Mode (Full names visible)'
        );
    };

    const handleSimulateFall = () => {
        // Pick Room 104 or 102 if not already in fall_alert, otherwise any resting/active room
        const candidates = residents.filter((r) => r.status !== 'fall_alert');
        const target =
            candidates.find((r) => r.room === '104') ||
            candidates.find((r) => r.room === '102') ||
            candidates[0];

        if (!target) return;

        setResidents((prev) =>
            prev.map((r) =>
                r.id === target.id
                    ? { ...r, status: 'fall_alert', lastMovement: 'Just now', respiration: Math.min(24, r.respiration + 3) }
                    : r
            )
        );

        const newAlert: ActiveAlert = {
            id: `alt-${Date.now()}`,
            residentId: target.id,
            room: target.room,
            type: 'fall_detected',
            triggeredAt: Date.now(),
            acknowledged: false,
        };
        setActiveAlert(newAlert);
        setElapsedSeconds(0);
        setActiveTab('live_shift');

        addAuditEntry(
            'ALERT_TRIGGERED',
            `Room ${target.room}`,
            'Ambient sensor detected sudden floor-level impact (Fall Detected).'
        );
    };

    const handleAcknowledgeAlert = () => {
        if (!activeAlert) return;
        setActiveAlert({ ...activeAlert, acknowledged: true, acknowledgedBy: role });
        addAuditEntry(
            'ALERT_ACKNOWLEDGED',
            `Room ${activeAlert.room}`,
            `Alert acknowledged in ${elapsedSeconds}s. Staff en route.`
        );
    };

    const handleResolveAlert = () => {
        if (!activeAlert) return;
        const responseTime = Math.max(1, elapsedSeconds);
        setAvgResponseSec((prev) => Math.round((prev * 4 + responseTime) / 5));

        setResidents((prev) =>
            prev.map((r) =>
                r.id === activeAlert.residentId
                    ? { ...r, status: 'resting', lastMovement: 'Just now' }
                    : r
            )
        );

        addAuditEntry(
            'ALERT_RESOLVED',
            `Room ${activeAlert.room}`,
            `Incident resolved in ${responseTime}s. Resident assessed and safe.`
        );
        setActiveAlert(null);
        triggerToast(`Room ${activeAlert.room} alert resolved (${responseTime}s)`);
    };

    const handleAddCareNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedResidentId || !newNoteText.trim()) return;

        const targetRes = residents.find((r) => r.id === selectedResidentId);
        if (!targetRes) return;

        const note: CareNote = {
            id: `note-${Date.now()}`,
            timestamp: getTimestamp().slice(0, 5),
            authorRole: role,
            text: newNoteText.trim(),
        };

        setResidents((prev) =>
            prev.map((r) => (r.id === selectedResidentId ? { ...r, notes: [note, ...r.notes] } : r))
        );

        addAuditEntry('CARE_NOTE', `Room ${targetRes.room}`, `Note logged: "${note.text}"`);
        setNewNoteText('');
        triggerToast('Care note saved & logged to Audit Log');
    };

    const handleExportCsv = () => {
        const headers = ['Room', 'Resident', 'Status', 'Respiration_BPM', 'Sleep_Score', 'Gait_Stability', 'Gait_7d_Delta'];
        const rows = residents.map((r) => [
            r.room,
            privacyMode ? r.initials : r.fullName,
            r.status,
            r.respiration,
            r.sleepScore,
            r.gaitStability,
            `${r.gaitDelta7d}%`,
        ]);
        const csvContent =
            'data:text/csv;charset=utf-8,' +
            [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `teton-care-health-report-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        addAuditEntry(
            'REPORT_EXPORT',
            'Facility Analytics',
            `Exported CSV clinical report (${privacyMode ? 'GDPR Anonymized' : 'Full Identifiers'}).`
        );
        triggerToast('Clinical CSV report downloaded');
    };

    const handleSaveThresholds = () => {
        addAuditEntry(
            'THRESHOLD_UPDATE',
            'Sensor Guardrails',
            `Updated thresholds: Gait < ${gaitAlertThreshold}%, Respiration > ${respAlertThreshold} bpm.`
        );
        setShowThresholdsModal(false);
        triggerToast('Sensor alert thresholds updated');
    };

    // --------------------------------------------------------------------------
    // DERIVED METRICS & FILTERED LISTS
    // --------------------------------------------------------------------------

    const kpis = useMemo(() => {
        const activeAlertsCount = residents.filter((r) => r.status === 'fall_alert' || r.status === 'out_of_bed').length;
        const restingCount = residents.filter((r) => r.status === 'resting').length;
        const elevatedRiskCount = residents.filter((r) => r.preventiveRisk || r.gaitStability < gaitAlertThreshold).length;
        return { activeAlertsCount, restingCount, elevatedRiskCount };
    }, [residents, gaitAlertThreshold]);

    const filteredResidents = useMemo(() => {
        return residents.filter((r) => {
            const matchesFilter =
                statusFilter === 'all' ||
                (statusFilter === 'needs_attention' &&
                    (r.status === 'fall_alert' || r.status === 'out_of_bed' || r.preventiveRisk)) ||
                (statusFilter === 'resting' && r.status === 'resting') ||
                (statusFilter === 'active' && r.status === 'active');

            const q = searchQuery.toLowerCase().trim();
            const matchesSearch =
                !q ||
                r.room.toLowerCase().includes(q) ||
                r.fullName.toLowerCase().includes(q) ||
                r.initials.toLowerCase().includes(q);

            return matchesFilter && matchesSearch;
        });
    }, [residents, statusFilter, searchQuery]);

    const rankedRiskResidents = useMemo(() => {
        return [...residents].sort((a, b) => a.gaitDelta7d - b.gaitDelta7d);
    }, [residents]);

    const selectedResident = useMemo(
        () => residents.find((r) => r.id === selectedResidentId) || null,
        [residents, selectedResidentId]
    );

    // Status badge styling helper
    const getStatusBadge = (status: ResidentStatus) => {
        switch (status) {
            case 'fall_alert':
                return {
                    label: t.statusFallAlert,
                    classes: 'bg-rose-600 text-white border-rose-700 animate-pulse',
                    dot: 'bg-white',
                };
            case 'out_of_bed':
                return {
                    label: t.statusOutOfBed,
                    classes: 'bg-amber-50 text-amber-800 border-amber-200',
                    dot: 'bg-amber-500',
                };
            case 'active':
                return {
                    label: t.statusActive,
                    classes: 'bg-teal-50 text-teal-800 border-teal-200',
                    dot: 'bg-teal-500',
                };
            case 'resting':
            default:
                return {
                    label: t.statusResting,
                    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    dot: 'bg-emerald-500',
                };
        }
    };

    // ============================================================================
    // RENDER
    // ============================================================================

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col">
            {/* ====================================================================
          TOP NAVIGATION BAR
      ==================================================================== */}
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                        {/* Brand & Live Sensor Pulse */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-teal-700 flex items-center justify-center shadow-sm">
                                    <Activity className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-slate-900 tracking-tight text-base">
                                            
                                        </span>
                                        <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                            </span>
                                            {t.liveSensors}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-none mt-0.5">{t.brandSubtitle}</p>
                                </div>
                            </div>
                        </div>

                        {/* Center Navigation Tabs */}
                        <nav className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/60 order-3 lg:order-2 w-full lg:w-auto justify-center">
                            <button
                                onClick={() => setActiveTab('live_shift')}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${activeTab === 'live_shift'
                                        ? 'bg-white text-teal-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                <Radio className="w-4 h-4" />
                                {t.tabLiveShift}
                                {kpis.activeAlertsCount > 0 && (
                                    <span className="ml-1 px-1.5 py-0.2 bg-rose-600 text-white text-[10px] font-bold rounded-full tabular-nums">
                                        {kpis.activeAlertsCount}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('health_trends')}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${activeTab === 'health_trends'
                                        ? 'bg-white text-teal-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                <TrendingUp className="w-4 h-4" />
                                {t.tabHealthTrends}
                            </button>
                            <button
                                onClick={() => setActiveTab('audit_log')}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${activeTab === 'audit_log'
                                        ? 'bg-white text-teal-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                <FileText className="w-4 h-4" />
                                {t.tabAuditLog}
                            </button>
                        </nav>

                        {/* Right Controls: Role, Privacy, Language, Simulate Fall */}
                        <div className="flex flex-wrap items-center gap-2 order-2 lg:order-3">
                            {/* Role Switcher */}
                            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/70">
                                <button
                                    onClick={() => setRole('care_worker')}
                                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${role === 'care_worker'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    {t.roleCareWorker}
                                </button>
                                <button
                                    onClick={() => setRole('care_manager')}
                                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${role === 'care_manager'
                                            ? 'bg-teal-700 text-white shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    {t.roleCareManager}
                                </button>
                            </div>

                            {/* Privacy Mode Toggle */}
                            <button
                                onClick={handleTogglePrivacy}
                                title={t.privacyMode}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${privacyMode
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                <span className="hidden sm:inline">{privacyMode ? t.privacyOn : t.privacyOff}</span>
                            </button>

                            {/* Language Switcher */}
                            <div className="flex items-center bg-white border border-slate-200 rounded-lg px-1.5 py-1">
                                <Globe className="w-3.5 h-3.5 text-slate-400 mr-1" />
                                {(['en', 'da', 'de'] as Language[]).map((l) => (
                                    <button
                                        key={l}
                                        onClick={() => setLang(l)}
                                        className={`px-1.5 py-0.5 rounded text-[11px] font-semibold uppercase transition-colors ${lang === l ? 'bg-teal-50 text-teal-800' : 'text-slate-400 hover:text-slate-700'
                                            }`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>

                            {/* Simulate Fall Alert Button */}
                            <button
                                onClick={handleSimulateFall}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all shadow-xs"
                            >
                                <Bell className="w-3.5 h-3.5" />
                                <span>{t.simulateFall}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* ====================================================================
          ACTIVE RISK ALERT BANNER (High-contrast Crimson)
      ==================================================================== */}
            {activeAlert && (
                <div className="bg-rose-600 text-white shadow-lg border-b border-rose-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 animate-pulse">
                                    <ShieldAlert className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-2 py-0.5 rounded bg-white text-rose-700 text-xs font-bold uppercase tracking-wide">
                                            {t.roomPrefix} {activeAlert.room}
                                        </span>
                                        <span className="font-semibold text-base">
                                            {activeAlert.type === 'fall_detected' ? t.alertFallDetected : t.alertBedExit}
                                        </span>
                                        <span className="text-rose-100 text-sm">
                                            •{' '}
                                            {(() => {
                                                const r = residents.find((res) => res.id === activeAlert.residentId);
                                                return r ? formatResidentName(r) : '';
                                            })()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-rose-100 mt-0.5">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>
                                            {t.elapsedTime}:{' '}
                                            <strong className="font-mono text-white text-sm tabular-nums">
                                                {formatElapsed(elapsedSeconds)}
                                            </strong>
                                        </span>
                                        {activeAlert.acknowledged && (
                                            <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-800/80 text-white font-medium">
                                                ✓ {t.acknowledgedResponding}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                                {!activeAlert.acknowledged && (
                                    <button
                                        onClick={handleAcknowledgeAlert}
                                        className="px-4 py-2 rounded-lg bg-white text-rose-700 font-semibold text-xs sm:text-sm hover:bg-rose-50 transition-colors shadow-sm"
                                    >
                                        {t.acknowledgeRespond}
                                    </button>
                                )}
                                <button
                                    onClick={handleResolveAlert}
                                    className="px-4 py-2 rounded-lg bg-rose-800 text-white border border-rose-400/40 font-semibold text-xs sm:text-sm hover:bg-rose-900 transition-colors"
                                >
                                    {t.markResolved}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ====================================================================
          MAIN CONTENT AREA
      ==================================================================== */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* ------------------------------------------------------------------
            VIEW 1: LIVE SHIFT (CARE WORKER VIEW)
        ------------------------------------------------------------------ */}
                {activeTab === 'live_shift' && (
                    <div className="space-y-6">
                        {/* KPI Summary Strip */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-slate-500">{t.kpiActiveAlerts}</span>
                                    <div
                                        className={`p-2 rounded-lg ${kpis.activeAlertsCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'
                                            }`}
                                    >
                                        <AlertTriangle className="w-4 h-4" />
                                    </div>
                                </div>
                                <p
                                    className={`text-2xl font-bold mt-2 tabular-nums ${kpis.activeAlertsCount > 0 ? 'text-rose-600' : 'text-slate-900'
                                        }`}
                                >
                                    {kpis.activeAlertsCount}
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-slate-500">{t.kpiResting}</span>
                                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                                        <Moon className="w-4 h-4" />
                                    </div>
                                </div>
                                <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                                    {kpis.restingCount} <span className="text-sm font-normal text-slate-400">/ {residents.length}</span>
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-slate-500">{t.kpiElevatedRisk}</span>
                                    <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                                        <Sparkles className="w-4 h-4" />
                                    </div>
                                </div>
                                <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{kpis.elevatedRiskCount}</p>
                            </div>

                            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-slate-500">{t.kpiAvgResponse}</span>
                                    <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                </div>
                                <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{avgResponseSec}s</p>
                            </div>
                        </div>

                        {/* Filter & Search Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(
                                    [
                                        { id: 'all', label: t.filterAll },
                                        { id: 'needs_attention', label: t.filterAttention },
                                        { id: 'resting', label: t.filterResting },
                                        { id: 'active', label: t.filterActive },
                                    ] as { id: FilterType; label: string }[]
                                ).map((f) => (
                                    <button
                                        key={f.id}
                                        onClick={() => setStatusFilter(f.id)}
                                        className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all border ${statusFilter === f.id
                                                ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>

                            <div className="relative w-full sm:w-64">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={t.searchPlaceholder}
                                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                                />
                            </div>
                        </div>

                        {/* Resident Room Grid */}
                        {filteredResidents.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-500 text-sm">
                                {t.noResults}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {filteredResidents.map((res) => {
                                    const badge = getStatusBadge(res.status);
                                    const isAlert = res.status === 'fall_alert';
                                    const hasRisk = res.preventiveRisk || res.gaitStability < gaitAlertThreshold;

                                    return (
                                        <button
                                            key={res.id}
                                            onClick={() => setSelectedResidentId(res.id)}
                                            className={`text-left group bg-white rounded-2xl p-4 border transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-600/30 ${isAlert
                                                    ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-sm'
                                                    : 'border-slate-200/80 hover:border-teal-300'
                                                }`}
                                        >
                                            {/* Card Header */}
                                            <div className="flex items-start justify-between gap-2 mb-3">
                                                <div>
                                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                        {t.roomPrefix} {res.room}
                                                    </span>
                                                    <h3 className="font-semibold text-slate-900 text-sm sm:text-base group-hover:text-teal-700 transition-colors">
                                                        {privacyMode ? res.initials : res.fullName}
                                                    </h3>
                                                </div>
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badge.classes}`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                                                    {badge.label}
                                                </span>
                                            </div>

                                            {/* Ambient Metrics Grid */}
                                            <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100">
                                                <div>
                                                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                        <HeartPulse className="w-3 h-3 text-teal-600" />
                                                        <span>{t.metricRespiration}</span>
                                                    </div>
                                                    <p
                                                        className={`text-sm font-semibold mt-0.5 tabular-nums ${res.respiration > respAlertThreshold ? 'text-amber-600' : 'text-slate-800'
                                                            }`}
                                                    >
                                                        {res.respiration}{' '}
                                                        <span className="text-[10px] font-normal text-slate-400">{t.bpm}</span>
                                                    </p>
                                                </div>

                                                <div>
                                                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                        <Moon className="w-3 h-3 text-indigo-500" />
                                                        <span>{t.metricSleep}</span>
                                                    </div>
                                                    <p className="text-sm font-semibold text-slate-800 mt-0.5 tabular-nums">
                                                        {res.sleepScore}%
                                                    </p>
                                                </div>

                                                <div>
                                                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                        <Footprints className="w-3 h-3 text-emerald-600" />
                                                        <span>{t.metricGait}</span>
                                                    </div>
                                                    <p
                                                        className={`text-sm font-semibold mt-0.5 tabular-nums ${res.gaitStability < gaitAlertThreshold ? 'text-amber-600' : 'text-slate-800'
                                                            }`}
                                                    >
                                                        {res.gaitStability}%
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Footer: Last Movement & AI Preventive Risk */}
                                            <div className="flex items-center justify-between mt-3">
                                                <span className="text-[11px] text-slate-400">
                                                    {t.lastMovement}: <span className="text-slate-600 font-medium">{res.lastMovement}</span>
                                                </span>
                                                {hasRisk ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/80 text-[10px] font-semibold">
                                                        <Sparkles className="w-3 h-3" />
                                                        {t.aiRiskBadge}
                                                    </span>
                                                ) : (
                                                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 transition-colors" />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* ------------------------------------------------------------------
            VIEW 2: HEALTH TRENDS (CARE MANAGER ANALYTICS VIEW)
        ------------------------------------------------------------------ */}
                {activeTab === 'health_trends' && (
                    <div className="space-y-6">
                        {/* Header & Manager Actions */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">{t.trendsTitle}</h2>
                                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t.trendsSubtitle}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                {role === 'care_manager' ? (
                                    <>
                                        <button
                                            onClick={() => setShowThresholdsModal(true)}
                                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                                        >
                                            <Sliders className="w-3.5 h-3.5" />
                                            {t.thresholdsBtn}
                                        </button>
                                        <button
                                            onClick={handleExportCsv}
                                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors shadow-xs"
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            {t.exportCsv}
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                                        <Shield className="w-4 h-4 text-teal-600 shrink-0" />
                                        <span>{t.managerOnlyHint}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Facility-wide Summary Charts */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-900">{t.weeklySleepAvg}</h3>
                                        <p className="text-xs text-slate-400">7-day facility aggregate (%)</p>
                                    </div>
                                    <span className="text-xl font-bold text-teal-700 tabular-nums">76.0%</span>
                                </div>
                                <div className="flex items-end justify-between gap-2 h-32 pt-4">
                                    {[
                                        { day: 'Mon', val: 79 },
                                        { day: 'Tue', val: 78 },
                                        { day: 'Wed', val: 76 },
                                        { day: 'Thu', val: 77 },
                                        { day: 'Fri', val: 75 },
                                        { day: 'Sat', val: 74 },
                                        { day: 'Sun', val: 76 },
                                    ].map((item) => (
                                        <div key={item.day} className="flex-1 flex flex-col items-center gap-1.5">
                                            <span className="text-[10px] font-medium text-slate-500 tabular-nums">{item.val}%</span>
                                            <div className="w-full bg-slate-100 rounded-t-lg h-20 flex items-end overflow-hidden">
                                                <div
                                                    className="w-full bg-teal-600/85 rounded-t-lg transition-all"
                                                    style={{ height: `${item.val}%` }}
                                                />
                                            </div>
                                            <span className="text-[11px] text-slate-400">{item.day}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 flex flex-col justify-between">
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900">{t.fallPreventionScore}</h3>
                                    <p className="text-xs text-slate-400 mt-0.5">Proactive interventions before fall events</p>
                                </div>
                                <div className="my-4 flex items-center gap-6">
                                    <div className="relative w-24 h-24 shrink-0">
                                        <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                                            <path
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="#e2e8f0"
                                                strokeWidth="3.2"
                                            />
                                            <path
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="#0f766e"
                                                strokeWidth="3.2"
                                                strokeDasharray="88, 100"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-lg font-bold text-slate-900 tabular-nums">88%</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-xs text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                            <span>-34% nocturnal falls vs. previous quarter</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-teal-600 shrink-0" />
                                            <span>3 residents currently flagged for early physio check</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* High-Risk Residents Table */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100">
                                <h3 className="text-sm font-semibold text-slate-900">{t.highRiskRanking}</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                                            <th className="px-5 py-3">{t.colResident}</th>
                                            <th className="px-5 py-3">{t.colGaitCurrent}</th>
                                            <th className="px-5 py-3">{t.colGaitTrend}</th>
                                            <th className="px-5 py-3">{t.colSleep}</th>
                                            <th className="px-5 py-3 text-right">{t.colAction}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {rankedRiskResidents.map((res) => (
                                            <tr key={res.id} className="hover:bg-slate-50/70 transition-colors">
                                                <td className="px-5 py-3.5">
                                                    <div className="font-medium text-slate-900">{formatResidentName(res)}</div>
                                                    {!privacyMode && (
                                                        <div className="text-xs text-slate-400">
                                                            {t.roomPrefix} {res.room}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 font-semibold tabular-nums text-slate-800">
                                                    {res.gaitStability}%
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${res.gaitDelta7d <= -5
                                                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            }`}
                                                    >
                                                        {res.gaitDelta7d < 0 ? (
                                                            <TrendingDown className="w-3 h-3" />
                                                        ) : (
                                                            <TrendingUp className="w-3 h-3" />
                                                        )}
                                                        {res.gaitDelta7d > 0 ? `+${res.gaitDelta7d}%` : `${res.gaitDelta7d}%`}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 tabular-nums text-slate-600">{res.sleepScore}%</td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <button
                                                        onClick={() => setSelectedResidentId(res.id)}
                                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
                                                    >
                                                        {t.inspectBtn}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------------
            VIEW 3: AUDIT LOG (PRIVACY & SAFETY)
        ------------------------------------------------------------------ */}
                {activeTab === 'audit_log' && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">{t.auditTitle}</h2>
                                <p className="text-xs text-slate-500 mt-0.5">{t.auditSubtitle}</p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium self-start">
                                <Shield className="w-3.5 h-3.5 text-teal-700" />
                                GDPR Audit Trail Active
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                                        <th className="px-5 py-3">{t.colTimestamp}</th>
                                        <th className="px-5 py-3">{t.colRole}</th>
                                        <th className="px-5 py-3">{t.colEvent}</th>
                                        <th className="px-5 py-3">{t.colTarget}</th>
                                        <th className="px-5 py-3">{t.colDetails}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                                    {auditLog.map((entry) => (
                                        <tr key={entry.id} className="hover:bg-slate-50/60">
                                            <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                                                {entry.timestamp}
                                            </td>
                                            <td className="px-5 py-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${entry.actorRole === 'care_manager'
                                                            ? 'bg-teal-50 text-teal-800'
                                                            : 'bg-slate-100 text-slate-700'
                                                        }`}
                                                >
                                                    <UserCheck className="w-3 h-3" />
                                                    {entry.actorRole === 'care_manager' ? t.roleCareManager : t.roleCareWorker}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 whitespace-nowrap">
                                                <span
                                                    className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${entry.action === 'ALERT_TRIGGERED'
                                                            ? 'bg-rose-100 text-rose-700'
                                                            : entry.action === 'ALERT_RESOLVED'
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-700'
                                                        }`}
                                                >
                                                    {entry.action}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 font-medium text-slate-800 whitespace-nowrap">{entry.target}</td>
                                            <td className="px-5 py-3 text-slate-600">{entry.details}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>

            {/* ====================================================================
          RESIDENT DETAIL SLIDE-OVER MODAL
      ==================================================================== */}
            {selectedResident && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex justify-end"
                    onClick={() => setSelectedResidentId(null)}
                >
                    <div
                        className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-teal-700 text-white text-xs font-semibold">
                                        {t.roomPrefix} {selectedResident.room}
                                    </span>
                                    <span className="text-xs text-slate-500">Age {selectedResident.age}</span>
                                </div>
                                <h2 className="text-lg font-bold text-slate-900 mt-1">
                                    {privacyMode ? selectedResident.initials : selectedResident.fullName}
                                </h2>
                            </div>
                            <button
                                onClick={() => setSelectedResidentId(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Scrollable Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Actionable AI Preventive Insight */}
                            <div
                                className={`p-4 rounded-2xl border ${selectedResident.preventiveRisk
                                        ? 'bg-amber-50/80 border-amber-200'
                                        : 'bg-teal-50/70 border-teal-200/80'
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-1.5">
                                    <Sparkles
                                        className={`w-4 h-4 ${selectedResident.preventiveRisk ? 'text-amber-600' : 'text-teal-700'
                                            }`}
                                    />
                                    <span
                                        className={`text-xs font-bold uppercase tracking-wider ${selectedResident.preventiveRisk ? 'text-amber-800' : 'text-teal-800'
                                            }`}
                                    >
                                        {t.modalAiInsight}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-800 leading-relaxed">
                                    {selectedResident.aiInsight[lang]}
                                </p>
                            </div>

                            {/* 7-Day Interactive SVG Charts */}
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                                    {t.modal7DayTrends}
                                </h3>
                                <div className="grid grid-cols-1 gap-3">
                                    <MiniTrendChart
                                        title={t.metricGait}
                                        unit="%"
                                        data={selectedResident.history7d.gait}
                                        days={selectedResident.history7d.days}
                                        colorHex="#0f766e"
                                        minVal={50}
                                        maxVal={100}
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <MiniTrendChart
                                            title={t.metricSleep}
                                            unit="%"
                                            data={selectedResident.history7d.sleep}
                                            days={selectedResident.history7d.days}
                                            colorHex="#4f46e5"
                                            minVal={40}
                                            maxVal={100}
                                        />
                                        <MiniTrendChart
                                            title={t.metricRespiration}
                                            unit={` ${t.bpm}`}
                                            data={selectedResident.history7d.respiration}
                                            days={selectedResident.history7d.days}
                                            colorHex="#059669"
                                            minVal={10}
                                            maxVal={25}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Care Notes & Quick Input */}
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                                    {t.modalCareNotes}
                                </h3>
                                <form onSubmit={handleAddCareNote} className="flex gap-2 mb-4">
                                    <input
                                        type="text"
                                        value={newNoteText}
                                        onChange={(e) => setNewNoteText(e.target.value)}
                                        placeholder={t.modalAddNotePlaceholder}
                                        className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                                    />
                                    <button
                                        type="submit"
                                        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors shrink-0"
                                    >
                                        <Plus className="w-4 h-4" />
                                        {t.modalAddNoteBtn}
                                    </button>
                                </form>

                                <div className="space-y-2.5">
                                    {selectedResident.notes.length === 0 ? (
                                        <p className="text-xs text-slate-400 italic">No shift notes logged yet.</p>
                                    ) : (
                                        selectedResident.notes.map((n) => (
                                            <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                                                    <span className="font-semibold text-slate-600">
                                                        {n.authorRole === 'care_manager' ? t.roleCareManager : t.roleCareWorker}
                                                    </span>
                                                    <span className="font-mono">{n.timestamp}</span>
                                                </div>
                                                <p className="text-xs sm:text-sm text-slate-700">{n.text}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ====================================================================
          CARE MANAGER THRESHOLDS MODAL
      ==================================================================== */}
            {showThresholdsModal && (
                <div
                    className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
                    onClick={() => setShowThresholdsModal(false)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-bold text-slate-900">{t.thresholdsModalTitle}</h3>
                            <button
                                onClick={() => setShowThresholdsModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                                    <span>Gait Stability Warning Threshold</span>
                                    <span className="font-bold text-teal-700 tabular-nums">&lt; {gaitAlertThreshold}%</span>
                                </div>
                                <input
                                    type="range"
                                    min={55}
                                    max={85}
                                    value={gaitAlertThreshold}
                                    onChange={(e) => setGaitAlertThreshold(Number(e.target.value))}
                                    className="w-full accent-teal-700"
                                />
                            </div>
                            <div>
                                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                                    <span>High Respiration Alert Threshold</span>
                                    <span className="font-bold text-teal-700 tabular-nums">&gt; {respAlertThreshold} bpm</span>
                                </div>
                                <input
                                    type="range"
                                    min={18}
                                    max={26}
                                    value={respAlertThreshold}
                                    onChange={(e) => setRespAlertThreshold(Number(e.target.value))}
                                    className="w-full accent-teal-700"
                                />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                onClick={() => setShowThresholdsModal(false)}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveThresholds}
                                className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800"
                            >
                                {t.thresholdsSave}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Subtle Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{toastMessage}</span>
                </div>
            )}
        </div>
    );
}