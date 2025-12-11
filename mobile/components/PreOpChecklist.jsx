import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Switch, ScrollView, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { API_URL } from '../config';

export default function PreOpChecklist() {
    const [formData, setFormData] = useState({
        patientId: '',
        surgeryType: '',
        staffId: '',
        role: 'Nurse',
        patientAge: '',
        timeIn: new Date().toISOString().slice(0, 16), // Default to approx now string
        signInCheck1: false,
        signInCheck2: false,
        timeOutCheck1: false,
        timeOutCheck2: false,
    });

    const [status, setStatus] = useState('idle'); // idle, submitting, success, error
    const [aiResult, setAiResult] = useState(null);

    const updateField = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setStatus('submitting');
        setAiResult(null);

        const payload = {
            patient_id: formData.patientId,
            surgery_type: formData.surgeryType,
            staff_id: formData.staffId,
            role: formData.role,
            patient_age: formData.patientAge ? parseInt(formData.patientAge) : null,
            time_in: formData.timeIn || null,
            checklist_data: {
                signInCheck1: formData.signInCheck1,
                signInCheck2: formData.signInCheck2,
                timeOutCheck1: formData.timeOutCheck1,
                timeOutCheck2: formData.timeOutCheck2,
            }
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const data = await response.json();
                setStatus('success');
                Alert.alert("Success", `Checklist saved! ID: ${data.id}`);

                if (data.safety_score !== undefined) {
                    setAiResult({
                        score: data.safety_score,
                        recommendation: data.recommendation,
                        warnings: data.warnings || []
                    });
                }
            } else {
                setStatus('error');
                Alert.alert("Error", "Failed to save checklist.");
            }
        } catch (error) {
            console.error(error);
            setStatus('error');
            Alert.alert("Network Error", "Could not connect to server.");
        }
    };

    const getRiskColor = (score) => {
        if (score < 50) return '#f8d7da'; // Red-ish
        if (score < 80) return '#fff3cd'; // Yellow-ish
        return '#d4edda'; // Green-ish
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <Text style={styles.header}>CertTrack Mobile</Text>

            {/* Patient Section */}
            <View style={styles.section}>
                <Text style={styles.label}>Patient ID</Text>
                <TextInput
                    style={styles.input}
                    value={formData.patientId}
                    onChangeText={(text) => updateField('patientId', text)}
                    placeholder="e.g. P-123"
                />

                <Text style={styles.label}>Surgery Type</Text>
                <TextInput
                    style={styles.input}
                    value={formData.surgeryType}
                    onChangeText={(text) => updateField('surgeryType', text)}
                    placeholder="e.g. Cardiac Bypass"
                />

                <Text style={styles.label}>Patient Age</Text>
                <TextInput
                    style={styles.input}
                    value={formData.patientAge}
                    onChangeText={(text) => updateField('patientAge', text)}
                    placeholder="e.g. 65"
                    keyboardType="numeric"
                />
            </View>

            {/* Staff Section */}
            <View style={styles.section}>
                <Text style={styles.label}>Staff ID</Text>
                <TextInput
                    style={styles.input}
                    value={formData.staffId}
                    onChangeText={(text) => updateField('staffId', text)}
                />

                <Text style={styles.label}>Role</Text>
                <View style={styles.row}>
                    <TouchableOpacity
                        style={[styles.roleBtn, formData.role === 'Nurse' && styles.roleBtnActive]}
                        onPress={() => updateField('role', 'Nurse')}
                    >
                        <Text style={formData.role === 'Nurse' ? styles.roleTextActive : styles.roleText}>Nurse</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.roleBtn, formData.role === 'Anesthesiologist' && styles.roleBtnActive]}
                        onPress={() => updateField('role', 'Anesthesiologist')}
                    >
                        <Text style={formData.role === 'Anesthesiologist' ? styles.roleTextActive : styles.roleText}>Anesth.</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Checklist Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sign In Phase</Text>
                <View style={styles.checkItem}>
                    <Text>Identity Verified</Text>
                    <Switch
                        value={formData.signInCheck1}
                        onValueChange={(val) => updateField('signInCheck1', val)}
                    />
                </View>
                <View style={styles.checkItem}>
                    <Text>Site Marking</Text>
                    <Switch
                        value={formData.signInCheck2}
                        onValueChange={(val) => updateField('signInCheck2', val)}
                    />
                </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={status === 'submitting'}
            >
                {status === 'submitting' ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.submitBtnText}>Submit Checklist</Text>
                )}
            </TouchableOpacity>

            {/* AI Result */}
            {aiResult && (
                <View style={[styles.aiBox, { backgroundColor: getRiskColor(aiResult.score) }]}>
                    <Text style={styles.aiTitle}>AI Risk Assessment</Text>
                    <Text style={styles.aiText}>Score: {aiResult.score}/100</Text>
                    <Text style={styles.aiText}>Rec: {aiResult.recommendation}</Text>
                    {aiResult.warnings.length > 0 && (
                        <View>
                            <Text style={[styles.aiText, { fontWeight: 'bold', marginTop: 5 }]}>Warnings:</Text>
                            {aiResult.warnings.map((w, i) => (
                                <Text key={i} style={styles.aiText}>• {w}</Text>
                            ))}
                        </View>
                    )}
                </View>
            )}

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    contentContainer: { padding: 20, paddingBottom: 50 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#333', textAlign: 'center' },
    section: { marginBottom: 20, backgroundColor: '#fff', padding: 15, borderRadius: 10 },
    label: { fontWeight: '600', marginBottom: 5, color: '#555' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 5, padding: 10, marginBottom: 15, fontSize: 16 },
    row: { flexDirection: 'row', gap: 10 },
    roleBtn: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#3498db', borderRadius: 5, alignItems: 'center' },
    roleBtnActive: { backgroundColor: '#3498db' },
    roleText: { color: '#3498db', fontWeight: 'bold' },
    roleTextActive: { color: '#fff', fontWeight: 'bold' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
    checkItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    submitBtn: { backgroundColor: '#2ecc71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    submitBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    aiBox: { marginTop: 25, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
    aiTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
    aiText: { fontSize: 16, marginBottom: 2 }
});
