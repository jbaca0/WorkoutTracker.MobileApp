import React, { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import FullScreenModal from './FullScreenModal';
import { FeedbackArea, FeedbackAreaLabels } from '../Enums/FeedbackArea';
import { FeedbackType, FeedbackTypeLabels, FeedbackTypeShortLabels } from '../Enums/FeedbackType';
import { FeedbackService } from '../Services/FeedbackService';
import { getDeviceContext } from '../Utils/deviceContext';
import { Colors } from '../Theme/colors';
import { useNotification } from '../Hooks/useNotification';

/** Mirrors Feedback.MaxBodyLength on the server, which rejects anything longer. */
const MaxBodyLength = 2000;

const TypeOptions = [FeedbackType.Bug, FeedbackType.Idea, FeedbackType.Other];
const AreaOptions = Object.values(FeedbackArea);

interface FeedbackModalProps {
    visible: boolean;
    onClose: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ visible, onClose }) => {
    const { showError, showSuccess } = useNotification();

    const [type, setType] = useState<FeedbackType>(FeedbackType.Bug);
    // Starts unset: a default would be left in place and misfile the feedback.
    const [area, setArea] = useState<FeedbackArea | null>(null);
    const [body, setBody] = useState('');
    const [areaError, setAreaError] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    function reset() {
        setType(FeedbackType.Bug);
        setArea(null);
        setBody('');
        setAreaError(null);
        setError(null);
        setSubmitting(false);
    }

    function handleClose() {
        reset();
        onClose();
    }

    function handleSelectArea(selected: FeedbackArea) {
        setArea(selected);
        setAreaError(null);
    }

    function handleChangeBody(text: string) {
        setBody(text);
        if (error) setError(null);
    }

    async function handleSubmit() {
        const bodyMissing = !body.trim();
        if (area === null) setAreaError('Please choose a part of the app.');
        if (bodyMissing) setError('Please describe what happened first.');
        if (area === null || bodyMissing) return;

        setSubmitting(true);
        try {
            await FeedbackService.submitFeedback({
                body: body.trim(),
                type,
                screen: area,
                ...getDeviceContext(),
            });
            showSuccess('Thanks — your feedback was sent.');
            handleClose();
        } catch {
            showError("Couldn't send your feedback. Please try again.");
            setSubmitting(false);
        }
    }

    return (
        <FullScreenModal visible={visible} onRequestClose={handleClose}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.header}>
                    <Pressable onPress={handleClose} disabled={submitting} style={styles.headerButton}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>
                    <Text style={styles.title}>Send Feedback</Text>
                    <Pressable
                        onPress={handleSubmit}
                        disabled={submitting}
                        style={styles.headerButton}
                    >
                        {submitting
                            ? <ActivityIndicator size="small" color={Colors.primary} />
                            : <Text style={styles.sendText}>Send</Text>}
                    </Pressable>
                </View>

                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.label}>What kind of feedback is this?</Text>
                    <View style={styles.typeRow}>
                        {TypeOptions.map(option => {
                            const selected = option === type;
                            return (
                                <Pressable
                                    key={option}
                                    onPress={() => setType(option)}
                                    disabled={submitting}
                                    style={[styles.typePill, selected && styles.typePillSelected]}
                                >
                                    <Text style={[styles.typePillText, selected && styles.typePillTextSelected]}>
                                        {FeedbackTypeShortLabels[option]}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                    <Text style={styles.typeHint}>{FeedbackTypeLabels[type]}</Text>

                    <Text style={styles.label}>Which part of the app is this about?</Text>
                    <View style={styles.areaRow}>
                        {AreaOptions.map(option => {
                            const selected = option === area;
                            return (
                                <Pressable
                                    key={option}
                                    onPress={() => handleSelectArea(option)}
                                    disabled={submitting}
                                    accessibilityRole="radio"
                                    accessibilityState={{ checked: selected, disabled: submitting }}
                                    style={[styles.typePill, selected && styles.typePillSelected]}
                                >
                                    <Text style={[styles.typePillText, selected && styles.typePillTextSelected]}>
                                        {FeedbackAreaLabels[option]}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                    {areaError ? <Text style={styles.areaErrorText}>{areaError}</Text> : null}

                    <Text style={styles.label}>Tell us what happened</Text>
                    <TextInput
                        style={[styles.input, error ? styles.inputError : null]}
                        value={body}
                        onChangeText={handleChangeBody}
                        placeholder="The more detail the better — what you expected, and what you saw instead."
                        placeholderTextColor={Colors.textSecondary}
                        multiline
                        textAlignVertical="top"
                        maxLength={MaxBodyLength}
                        editable={!submitting}
                    />
                    <View style={styles.metaRow}>
                        {error
                            ? <Text style={styles.errorText}>{error}</Text>
                            : <Text style={styles.hintText}>Your app and device versions are attached automatically.</Text>}
                        <Text style={styles.counter}>{body.length}/{MaxBodyLength}</Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </FullScreenModal>
    );
};

const styles = StyleSheet.create({
    flex: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerButton: { padding: 8, minWidth: 64 },
    title: { color: Colors.text, fontSize: 17, fontWeight: '600' },
    cancelText: { color: Colors.textSecondary, fontSize: 16 },
    sendText: { color: Colors.primary, fontSize: 16, fontWeight: '600', textAlign: 'right' },
    content: { padding: 16 },
    label: { color: Colors.text, fontSize: 15, fontWeight: '600', marginBottom: 8, marginTop: 8 },
    typeRow: { flexDirection: 'row', gap: 8 },
    areaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
    typePill: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    typePillSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    typePillText: { color: Colors.textSecondary, fontSize: 14 },
    typePillTextSelected: { color: Colors.text, fontWeight: '600' },
    typeHint: { color: Colors.textSecondary, fontSize: 13, marginTop: 8 },
    input: {
        backgroundColor: Colors.inputBackground,
        color: Colors.text,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 12,
        fontSize: 15,
        minHeight: 140,
    },
    inputError: { borderColor: Colors.error },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        gap: 12,
    },
    errorText: { color: Colors.error, fontSize: 13, flex: 1 },
    areaErrorText: { color: Colors.error, fontSize: 13, marginBottom: 8 },
    hintText: { color: Colors.textSecondary, fontSize: 13, flex: 1 },
    counter: { color: Colors.textSecondary, fontSize: 13 },
});

export default FeedbackModal;
