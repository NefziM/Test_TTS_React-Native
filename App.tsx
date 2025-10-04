/*
//react-native-tts
// import React, { useState, useEffect, useCallback } from 'react';
import { View, Button, Text, StyleSheet, ScrollView } from 'react-native';
import Tts from 'react-native-tts';

// Types pour TypeScript
interface Voice {
  id: string;
  name: string;
  language: string;
}

interface Language {
  code: string;
  name: string;
  text: string;
}

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState('fr-FR');
  const [selectedGender, setSelectedGender] = useState('female');
  const [speechRate, setSpeechRate] = useState(0.5);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [voices, setVoices] = useState<Voice[]>([]);

  // Configuration des langues
  const languages: Language[] = [
    { code: 'fr-FR', name: 'Français', text: 'Bonjour, ceci est un test de synthèse vocale.' },
    { code: 'en-US', name: 'English', text: 'Hello, this is a text to speech test.' },
    { code: 'ar-SA', name: 'العربية', text: 'مرحبا، هذا اختبار تحويل النص إلى كلام.' }
  ];

  const initializeTTS = useCallback(async () => {
    try {
      await Tts.getInitStatus();
      
      // Récupérer les voix disponibles
      const availableVoices = await Tts.voices();
      setVoices(availableVoices as Voice[]);
      
      // Configurer les paramètres par défaut
      Tts.setDefaultRate(speechRate);
      Tts.setDefaultLanguage(selectedLanguage);
      
    } catch (error) {
      console.error('Erreur initialisation TTS:', error);
    }
  }, [speechRate, selectedLanguage]);

  useEffect(() => {
    initializeTTS();
  }, [initializeTTS]);

  const getVoiceGender = (voice: Voice): string => {
    const name = voice.name.toLowerCase();
    if (name.includes('female') || name.includes('femme') || name.includes('woman')) {
      return 'female';
    } else if (name.includes('male') || name.includes('homme') || name.includes('man')) {
      return 'male';
    }
    return 'unknown';
  };

  const setVoiceByGender = async () => {
    try {
      const languageVoices = voices.filter(voice => 
        voice.language.startsWith(selectedLanguage.split('-')[0])
      );
      
      const genderVoice = languageVoices.find(voice => 
        getVoiceGender(voice) === selectedGender
      );
      
      if (genderVoice) {
        await Tts.setDefaultVoice(genderVoice.id);
      }
    } catch (error) {
      console.error('Erreur sélection voix:', error);
    }
  };

  const speak = async () => {
    if (isSpeaking) return;

    const selectedLang = languages.find(lang => lang.code === selectedLanguage);
    const testText = selectedLang ? selectedLang.text : 'Test';

    setIsSpeaking(true);
    setResponseTime(null);
    const startTime = Date.now();

    try {
      // Configurer la langue et la vitesse
      await Tts.setDefaultLanguage(selectedLanguage);
      await Tts.setDefaultRate(speechRate);
      
      // Configurer la voix par genre
      await setVoiceByGender();

      // Démarrer la synthèse vocale
      await Tts.speak(testText);

      // Écouter l'événement de fin
      Tts.addEventListener('tts-finish', onSpeechFinish);
      Tts.addEventListener('tts-error', onSpeechError);

    } catch (error) {
      console.error('Erreur:', error);
      setResponseTime(-1);
      setIsSpeaking(false);
    }
  };

  const onSpeechFinish = (event: any) => {
    const endTime = Date.now();
    const startTime = event?.utteranceId ? parseInt(event.utteranceId, 10) : Date.now() - 1000;
    const time = endTime - startTime;
    
    setResponseTime(time);
    setIsSpeaking(false);
    
    Tts.removeEventListener('tts-finish', onSpeechFinish);
    Tts.removeEventListener('tts-error', onSpeechError);
  };

  const onSpeechError = (event: any) => {
    console.error('Erreur TTS:', event);
    setResponseTime(-1);
    setIsSpeaking(false);
    
    // Nettoyer les listeners
    Tts.removeEventListener('tts-finish', onSpeechFinish);
    Tts.removeEventListener('tts-error', onSpeechError);
  };

  const stopSpeaking = () => {
    Tts.stop();
    setIsSpeaking(false);
    setResponseTime(null);
  };

  const getResultContainerStyle = () => {
    if (responseTime === -1) {
      return [styles.resultContainer, styles.errorContainer];
    }
    return [styles.resultContainer, styles.successContainer];
  };

  const getResultTextStyle = () => {
    if (responseTime === -1) {
      return [styles.resultText, styles.errorText];
    }
    return [styles.resultText, styles.successText];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test React Native TTS</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Langue:</Text>
        <ScrollView horizontal style={styles.scrollView}>
          {languages.map(lang => (
            <View key={lang.code} style={styles.buttonWrapper}>
              <Button
                title={lang.name}
                onPress={() => setSelectedLanguage(lang.code)}
                color={selectedLanguage === lang.code ? '#4CAF50' : '#2196F3'}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Genre vocal:</Text>
        <View style={styles.genderContainer}>
          <Button
            title="Femme"
            onPress={() => setSelectedGender('female')}
            color={selectedGender === 'female' ? '#E91E63' : '#9C27B0'}
          />
          <Button
            title="Homme"
            onPress={() => setSelectedGender('male')}
            color={selectedGender === 'male' ? '#2196F3' : '#3F51B5'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Vitesse: {speechRate.toFixed(1)}</Text>
        <View style={styles.rateContainer}>
          <Button 
            title="Lent" 
            onPress={() => setSpeechRate(0.3)}
            color={speechRate === 0.3 ? '#FF9800' : '#FFB74D'}
          />
          <Button 
            title="Normal" 
            onPress={() => setSpeechRate(0.5)}
            color={speechRate === 0.5 ? '#FF9800' : '#FFB74D'}
          />
          <Button 
            title="Rapide" 
            onPress={() => setSpeechRate(0.8)}
            color={speechRate === 0.8 ? '#FF9800' : '#FFB74D'}
          />
        </View>
        <View style={styles.rateSlider}>
          <Button 
            title="-" 
            onPress={() => setSpeechRate(Math.max(0.1, speechRate - 0.1))}
          />
          <Text style={styles.rateValue}>{speechRate.toFixed(1)}</Text>
          <Button 
            title="+" 
            onPress={() => setSpeechRate(Math.min(1.0, speechRate + 0.1))}
          />
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          Paramètres: {languages.find(l => l.code === selectedLanguage)?.name} | 
          {selectedGender === 'female' ? ' Femme' : ' Homme'} | 
          Vitesse: {speechRate}
        </Text>
        <Text style={styles.voiceInfo}>
          {voices.length > 0 ? `${voices.length} voix disponibles` : 'Chargement des voix...'}
        </Text>
      </View>

      <View style={styles.testSection}>
        <View style={styles.buttonRow}>
          <Button
            title={isSpeaking ? "En cours..." : "Lancer le test"}
            onPress={speak}
            disabled={isSpeaking}
            color="#4CAF50"
          />
          <Button
            title="Arrêter"
            onPress={stopSpeaking}
            disabled={!isSpeaking}
            color="#FF5722"
          />
        </View>

        {responseTime !== null && (
          <View style={getResultContainerStyle()}>
            <Text style={getResultTextStyle()}>
              {responseTime === -1 
                ? '❌ Erreur lors de la synthèse' 
                : `✅ Temps de réponse: ${responseTime}ms`
              }
            </Text>
            {responseTime !== -1 && responseTime > 1000 && (
              <Text style={styles.performanceNote}>
                Performance: {responseTime < 500 ? 'Excellente' : responseTime < 1000 ? 'Bonne' : 'Lente'}
              </Text>
            )}
          </View>
        )}
      </View>

      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Instructions:</Text>
        <Text style={styles.helpText}>1. Choisissez la langue</Text>
        <Text style={styles.helpText}>2. Sélectionnez le genre vocal</Text>
        <Text style={styles.helpText}>3. Ajustez la vitesse (0.1-1.0)</Text>
        <Text style={styles.helpText}>4. Cliquez sur "Lancer le test"</Text>
        <Text style={styles.helpText}>5. Le temps de réponse s'affichera</Text>
      </View>

      {responseTime !== null && responseTime !== -1 && (
        <View style={styles.performanceSection}>
          <Text style={styles.performanceTitle}>Performance:</Text>
          <Text style={styles.performanceText}>
            {responseTime < 300 ? '🚀 Excellente' : 
             responseTime < 600 ? '✅ Bonne' : 
             responseTime < 1000 ? '⚠️ Moyenne' : '🐌 Lente'}
          </Text>
          <Text style={styles.performanceDetail}>
            Temps idéal: {'<'} 300ms | Acceptable: {'<'} 600ms
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  scrollView: {
    flexDirection: 'row',
  },
  buttonWrapper: {
    marginHorizontal: 5,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  rateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  rateSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    color: '#333',
  },
  infoSection: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1565C0',
    textAlign: 'center',
    marginBottom: 5,
  },
  voiceInfo: {
    fontSize: 12,
    color: '#1976D2',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  testSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  resultContainer: {
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
  },
  successContainer: {
    backgroundColor: '#E8F5E8',
    borderColor: '#2E7D32',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderColor: '#D32F2F',
  },
  resultText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  successText: {
    color: '#2E7D32',
  },
  errorText: {
    color: '#D32F2F',
  },
  performanceNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
    fontStyle: 'italic',
  },
  helpSection: {
    backgroundColor: '#F3E5F5',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
    marginBottom: 15,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#7B1FA2',
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  performanceSection: {
    backgroundColor: '#FFF9C4',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FBC02D',
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#F57F17',
  },
  performanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F57F17',
    marginBottom: 5,
  },
  performanceDetail: {
    fontSize: 12,
    color: '#F9A825',
    fontStyle: 'italic',
  },
});
*/
//@mhpdev/react-native-speech
/*
import React, { useState, useEffect } from 'react';
import { View, Button, Text, StyleSheet, ScrollView } from 'react-native';
import Speech from '@mhpdev/react-native-speech';

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState('fr-FR');
  const [selectedGender, setSelectedGender] = useState('female');
  const [speechRate, setSpeechRate] = useState(0.5);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  // Configuration des langues
  const languages = [
    { code: 'fr-FR', name: 'Français', text: 'Bonjour, ceci est un test de synthèse vocale.' },
    { code: 'en-US', name: 'English', text: 'Hello, this is a text to speech test.' },
    { code: 'ar-SA', name: 'العربية', text: 'مرحبا، هذا اختبار تحويل النص إلى كلام.' }
  ];

  useEffect(() => {
    // Vérifier la disponibilité au démarrage
    checkAvailability();
  }, []);

  const checkAvailability = async (): Promise<void> => {
    try {
      // Pour @mhpdev/react-native-speech, on suppose disponible
      // Si la librairie a une méthode isAvailable, utilisez-la
      setIsAvailable(true);
    } catch (error) {
      console.error('Erreur vérification disponibilité:', error);
      setIsAvailable(false);
    }
  };

  const speak = async (): Promise<void> => {
    if (isSpeaking || !isAvailable) return;

    const selectedLang = languages.find(lang => lang.code === selectedLanguage);
    const testText = selectedLang ? selectedLang.text : 'Test';

    setIsSpeaking(true);
    setResponseTime(null);
    const startTime = Date.now();

    try {
      // Configuration pour @mhpdev/react-native-speech
      const speechOptions = {
        language: selectedLanguage,
        rate: speechRate,
        pitch: selectedGender === 'female' ? 1.2 : 0.8,
      };

      await Speech.speak(testText, speechOptions);

      const endTime = Date.now();
      const time = endTime - startTime;
      setResponseTime(time);

    } catch (error) {
      console.error('Erreur:', error);
      setResponseTime(-1);
    } finally {
      setIsSpeaking(false);
    }
  };

  const getResultContainerStyle = () => {
    if (responseTime === -1) {
      return [styles.resultContainer, styles.errorContainer];
    }
    return [styles.resultContainer, styles.successContainer];
  };

  const getResultTextStyle = () => {
    if (responseTime === -1) {
      return [styles.resultText, styles.errorText];
    }
    return [styles.resultText, styles.successText];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Speech Simple</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Langue:</Text>
        <ScrollView horizontal style={styles.scrollView}>
          {languages.map(lang => (
            <View key={lang.code} style={styles.buttonWrapper}>
              <Button
                title={lang.name}
                onPress={() => setSelectedLanguage(lang.code)}
                color={selectedLanguage === lang.code ? '#4CAF50' : '#2196F3'}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Genre vocal:</Text>
        <View style={styles.genderContainer}>
          <Button
            title="Femme"
            onPress={() => setSelectedGender('female')}
            color={selectedGender === 'female' ? '#E91E63' : '#9C27B0'}
          />
          <Button
            title="Homme"
            onPress={() => setSelectedGender('male')}
            color={selectedGender === 'male' ? '#2196F3' : '#3F51B5'}
          />
        </View>
      </View>

  
      <View style={styles.section}>
        <Text style={styles.label}>Vitesse: {speechRate.toFixed(1)}</Text>
        <View style={styles.rateContainer}>
          <Button 
            title="Lent" 
            onPress={() => setSpeechRate(0.3)}
            color={speechRate === 0.3 ? '#FF9800' : '#FFB74D'}
          />
          <Button 
            title="Normal" 
            onPress={() => setSpeechRate(0.5)}
            color={speechRate === 0.5 ? '#FF9800' : '#FFB74D'}
          />
          <Button 
            title="Rapide" 
            onPress={() => setSpeechRate(0.8)}
            color={speechRate === 0.8 ? '#FF9800' : '#FFB74D'}
          />
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          Paramètres: {languages.find(l => l.code === selectedLanguage)?.name} | 
          {selectedGender === 'female' ? ' Femme' : ' Homme'} | 
          Vitesse: {speechRate}
        </Text>
      </View>

      <View style={styles.testSection}>
        <Button
          title={isSpeaking ? "En cours..." : "Lancer le test"}
          onPress={speak}
          disabled={isSpeaking || !isAvailable}
          color="#4CAF50"
        />

        {responseTime !== null && (
          <View style={getResultContainerStyle()}>
            <Text style={getResultTextStyle()}>
              {responseTime === -1 
                ? '❌ Erreur lors de la synthèse' 
                : `✅ Temps de réponse: ${responseTime}ms`
              }
            </Text>
          </View>
        )}

        {!isAvailable && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningText}>
              ⚠️ La synthèse vocale n'est pas disponible
            </Text>
          </View>
        )}
      </View>

      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Instructions:</Text>
        <Text style={styles.helpText}>1. Choisissez la langue</Text>
        <Text style={styles.helpText}>2. Sélectionnez le genre vocal</Text>
        <Text style={styles.helpText}>3. Ajustez la vitesse</Text>
        <Text style={styles.helpText}>4. Cliquez sur "Lancer le test"</Text>
        <Text style={styles.helpText}>5. Le temps de réponse s'affichera</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  scrollView: {
    flexDirection: 'row',
  },
  buttonWrapper: {
    marginHorizontal: 5,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  rateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoSection: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1565C0',
    textAlign: 'center',
  },
  testSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultContainer: {
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
  },
  successContainer: {
    backgroundColor: '#E8F5E8',
    borderColor: '#2E7D32',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderColor: '#D32F2F',
  },
  resultText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  successText: {
    color: '#2E7D32',
  },
  errorText: {
    color: '#D32F2F',
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  warningText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#EF6C00',
    textAlign: 'center',
  },
  helpSection: {
    backgroundColor: '#F3E5F5',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#7B1FA2',
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
}); */

//react-native-sherpa-onnx-offline-tts
import React, { useState, useEffect, useCallback } from 'react';
import { View, Button, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import SherpaOnnxTts from 'react-native-sherpa-onnx-offline-tts';

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState('fr');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('0');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  // Configuration des langues et modèles
  const languages = [
    { code: 'fr', name: 'Français', text: 'Bonjour, ceci est un test de synthèse vocale hors ligne.' },
    { code: 'en', name: 'English', text: 'Hello, this is an offline text to speech test.' },
    { code: 'ar', name: 'العربية', text: 'مرحبا، هذا اختبار تحويل النص إلى كلام بدون اتصال.' }
  ];

  // Speakers simulés
  const availableSpeakers = [
    { id: '0', name: 'Voix 1' },
    { id: '1', name: 'Voix 2' },
    { id: '2', name: 'Voix 3' },
  ];

  // Initialisation de Sherpa Onnx TTS
  const initializeTTS = useCallback(async () => {
    try {
      console.log('Début initialisation TTS...');
      setInitializationError(null);
      
      // Utiliser le modelId basé sur la langue sélectionnée
      const modelId = selectedLanguage;
      
      await SherpaOnnxTts.initialize(modelId);
      setIsInitialized(true);
      console.log('Sherpa Onnx TTS initialisé avec succès');
      
    } catch (error) {
      console.error('Erreur initialisation Sherpa Onnx:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      setInitializationError(errorMessage);
      setIsInitialized(false);
      
      Alert.alert(
        'Erreur d\'initialisation', 
        `Impossible d'initialiser la synthèse vocale: ${errorMessage}\n\nVérifiez que les modèles sont correctement installés.`
      );
    }
  }, [selectedLanguage]);

  const reinitializeTTS = async () => {
    setIsInitialized(false);
    setInitializationError(null);
    await initializeTTS();
  };

  useEffect(() => {
    initializeTTS();
  }, [initializeTTS]);

  const speak = async () => {
    if (isSpeaking) {
      console.log('Déjà en train de parler');
      return;
    }

    if (!isInitialized) {
      console.log('TTS non initialisé');
      Alert.alert('Erreur', 'La synthèse vocale n\'est pas initialisée');
      return;
    }

    const selectedLang = languages.find(lang => lang.code === selectedLanguage);
    const testText = selectedLang ? selectedLang.text : 'Test de synthèse vocale';

    console.log('Début synthèse:', { text: testText, speaker: selectedSpeaker, speed: speechRate });

    setIsSpeaking(true);
    setResponseTime(null);
    const startTime = Date.now();

    try {
      // Utiliser generateAndPlay pour la synthèse vocale
      await SherpaOnnxTts.generateAndPlay(testText, selectedSpeaker, speechRate);

      const endTime = Date.now();
      const time = endTime - startTime;
      setResponseTime(time);
      console.log('Synthèse terminée en', time, 'ms');

    } catch (error) {
      console.error('Erreur synthèse vocale:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      setResponseTime(-1);
      
      Alert.alert(
        'Erreur de synthèse', 
        `Impossible de synthétiser la parole: ${errorMessage}`
      );
    } finally {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = async () => {
    try {
      console.log('Arrêt de la synthèse...');
      // Déinitialiser pour arrêter
      await SherpaOnnxTts.deinitialize();
      setIsSpeaking(false);
      setIsInitialized(false);
      
      // Réinitialiser après un court délai
      setTimeout(() => {
        initializeTTS();
      }, 1000);
      
    } catch (error) {
      console.error('Erreur arrêt:', error);
    }
  };

  const testSimple = async () => {
    console.log('Test simple démarré');
    await speak();
  };

  const getResultContainerStyle = () => {
    if (responseTime === -1) {
      return [styles.resultContainer, styles.errorContainer];
    }
    return [styles.resultContainer, styles.successContainer];
  };

  const getResultTextStyle = () => {
    if (responseTime === -1) {
      return [styles.resultText, styles.errorText];
    }
    return [styles.resultText, styles.successText];
  };

  const getStatusStyle = () => {
    if (initializationError) {
      return styles.statusError;
    }
    return isInitialized ? styles.statusInitialized : styles.statusInitializing;
  };

  const getStatusText = () => {
    if (initializationError) {
      return '❌ Erreur';
    }
    return isInitialized ? '✅ Initialisé' : '🔄 Initialisation...';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Sherpa Onnx TTS Offline</Text>

      {/* Statut d'initialisation */}
      <View style={styles.section}>
        <Text style={styles.label}>Statut:</Text>
        <View style={[styles.statusIndicator, getStatusStyle()]}>
          <Text style={styles.statusText}>
            {getStatusText()}
          </Text>
        </View>
        {initializationError && (
          <Text style={styles.errorText}>
            Erreur: {initializationError}
          </Text>
        )}
        {initializationError && (
          <Button
            title="Réessayer l'initialisation"
            onPress={reinitializeTTS}
            color="#FF9800"
          />
        )}
      </View>

      {/* Sélection de langue */}
      <View style={styles.section}>
        <Text style={styles.label}>Langue/Modèle:</Text>
        <ScrollView horizontal style={styles.scrollView}>
          {languages.map(lang => (
            <View key={lang.code} style={styles.buttonWrapper}>
              <Button
                title={lang.name}
                onPress={() => setSelectedLanguage(lang.code)}
                color={selectedLanguage === lang.code ? '#4CAF50' : '#2196F3'}
                disabled={isSpeaking}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Sélection du speaker */}
      <View style={styles.section}>
        <Text style={styles.label}>Voix (Speaker ID):</Text>
        <ScrollView horizontal style={styles.scrollView}>
          {availableSpeakers.map(speaker => (
            <View key={speaker.id} style={styles.buttonWrapper}>
              <Button
                title={speaker.name}
                onPress={() => setSelectedSpeaker(speaker.id)}
                color={selectedSpeaker === speaker.id ? '#E91E63' : '#9C27B0'}
                disabled={isSpeaking}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Contrôle de vitesse */}
      <View style={styles.section}>
        <Text style={styles.label}>Vitesse: {speechRate.toFixed(1)}</Text>
        <View style={styles.rateContainer}>
          <Button 
            title="Lent" 
            onPress={() => setSpeechRate(0.8)}
            color={speechRate === 0.8 ? '#FF9800' : '#FFB74D'}
            disabled={isSpeaking}
          />
          <Button 
            title="Normal" 
            onPress={() => setSpeechRate(1.0)}
            color={speechRate === 1.0 ? '#FF9800' : '#FFB74D'}
            disabled={isSpeaking}
          />
          <Button 
            title="Rapide" 
            onPress={() => setSpeechRate(1.2)}
            color={speechRate === 1.2 ? '#FF9800' : '#FFB74D'}
            disabled={isSpeaking}
          />
        </View>
        <View style={styles.rateSlider}>
          <Button 
            title="-" 
            onPress={() => setSpeechRate(Math.max(0.5, speechRate - 0.1))}
            disabled={isSpeaking}
          />
          <Text style={styles.rateValue}>{speechRate.toFixed(1)}</Text>
          <Button 
            title="+" 
            onPress={() => setSpeechRate(Math.min(2.0, speechRate + 0.1))}
            disabled={isSpeaking}
          />
        </View>
      </View>

      {/* Affichage des paramètres actuels */}
      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          Modèle: {selectedLanguage} | Speaker: {selectedSpeaker} | Vitesse: {speechRate}
        </Text>
        <Text style={styles.debugText}>
          Statut: {isInitialized ? 'Prêt' : 'Non initialisé'} | 
          Parle: {isSpeaking ? 'Oui' : 'Non'}
        </Text>
      </View>

      {/* Boutons de test et résultat */}
      <View style={styles.testSection}>
        <View style={styles.buttonRow}>
          <Button
            title={isSpeaking ? "Synthèse en cours..." : "Tester la synthèse"}
            onPress={testSimple}
            disabled={isSpeaking || !isInitialized}
            color="#4CAF50"
          />
          <Button
            title="Arrêter"
            onPress={stopSpeaking}
            disabled={!isSpeaking}
            color="#FF5722"
          />
        </View>

        {!isInitialized && !initializationError && (
          <Text style={styles.waitingText}>
            Veuillez attendre l'initialisation...
          </Text>
        )}

        {initializationError && (
          <Text style={styles.errorHelpText}>
            Le bouton sera activé après une initialisation réussie
          </Text>
        )}

        {responseTime !== null && (
          <View style={getResultContainerStyle()}>
            <Text style={getResultTextStyle()}>
              {responseTime === -1 
                ? '❌ Erreur de synthèse' 
                : `✅ Temps: ${responseTime}ms`
              }
            </Text>
            {responseTime !== -1 && (
              <Text style={styles.performanceNote}>
                Performance: {responseTime < 1000 ? '🚀 Excellente' : responseTime < 2000 ? '✅ Bonne' : '⚠️ Lente'}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Aide au débogage */}
      <View style={styles.debugSection}>
        <Text style={styles.debugTitle}>Débogage:</Text>
        <Text style={styles.debugText}>• Vérifiez que les modèles sont installés</Text>
        <Text style={styles.debugText}>• ModelId doit correspondre à vos fichiers</Text>
        <Text style={styles.debugText}>• Consultez les logs pour plus d'infos</Text>
        <Button
          title="Forcer la réinitialisation"
          onPress={reinitializeTTS}
          color="#607D8B"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  statusIndicator: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  statusInitialized: {
    backgroundColor: '#4CAF50',
  },
  statusInitializing: {
    backgroundColor: '#FF9800',
  },
  statusError: {
    backgroundColor: '#F44336',
  },
  statusText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 14,
  },
  scrollView: {
    flexDirection: 'row',
  },
  buttonWrapper: {
    marginHorizontal: 4,
  },
  rateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  rateSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    color: '#333',
  },
  infoSection: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1565C0',
    textAlign: 'center',
    marginBottom: 5,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  testSection: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  resultContainer: {
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
  },
  successContainer: {
    backgroundColor: '#E8F5E8',
    borderColor: '#2E7D32',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderColor: '#D32F2F',
  },
  resultText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  successText: {
    color: '#2E7D32',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },
  performanceNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
    fontStyle: 'italic',
  },
  waitingText: {
    textAlign: 'center',
    color: '#FF9800',
    fontStyle: 'italic',
    marginVertical: 10,
  },
  errorHelpText: {
    textAlign: 'center',
    color: '#F44336',
    fontStyle: 'italic',
    marginVertical: 10,
  },
  debugSection: {
    backgroundColor: '#ECEFF1',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#607D8B',
  },
  debugTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#455A64',
  },
});