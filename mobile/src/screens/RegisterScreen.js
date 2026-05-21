import React, { useState, useContext, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, Image, ScrollView } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

export default function RegisterScreen({ navigation }) {
  const { register, googleLogin, appleLogin } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patron'); // 'patron' (Customer) or 'service_partner' (Worker/Partner)
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);

  // Custom focus state for beautiful borders
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '98662134377-p01aj6dk19vr163pmdi0uq9d74hvqm7p.apps.googleusercontent.com',
    });
  }, []);

  const isPatron = role === 'patron';
  const themeColor = isPatron ? '#3b82f6' : '#f97316'; // Neon Blue vs Vivid Orange
  const secondaryThemeColor = isPatron ? '#60a5fa' : '#fb923c';

  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.idToken || (userInfo.data && userInfo.data.idToken);
      
      if (idToken) {
        const result = await googleLogin(idToken, role);
        if (!result.success) {
          Alert.alert('Google Sign Up Failed', result.message);
        }
      } else {
        Alert.alert('Error', 'Failed to retrieve Google ID Token.');
      }
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled flow
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // Already in progress
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Play services not available or outdated.');
      } else {
        Alert.alert('Error', error.message || 'Unknown error occurred.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAppleSignup = async () => {
    try {
      setAppleLoading(true);
      // Apple registration matches social authentication flow
      const result = await appleLogin('mock-apple-identity-token', role);
      if (!result.success) {
        Alert.alert('Apple Sign Up Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Apple Sign Up Failed');
    } finally {
      setAppleLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    setLoading(true);
    const result = await register(username, email, password, role);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Registration Failed', result.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Aura Ambient Lights */}
      <View style={[styles.glowBlob1, { backgroundColor: themeColor, opacity: 0.08 }]} />
      <View style={[styles.glowBlob2, { backgroundColor: themeColor, opacity: 0.06 }]} />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Premium Segmented Switcher */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[
              styles.segmentButton,
              isPatron && { backgroundColor: themeColor }
            ]}
            onPress={() => setRole('patron')}
            activeOpacity={0.8}
          >
            <Text style={[styles.segmentText, isPatron && styles.segmentTextActive]}>
              Customer App
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.segmentButton,
              !isPatron && { backgroundColor: themeColor }
            ]}
            onPress={() => setRole('service_partner')}
            activeOpacity={0.8}
          >
            <Text style={[styles.segmentText, !isPatron && styles.segmentTextActive]}>
              Partner App
            </Text>
          </TouchableOpacity>
        </View>

        {/* Brand Identity */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoWrapper, { borderColor: themeColor, shadowColor: themeColor }]}>
            <Image source={require('../assets/logo.png')} style={styles.logo} />
          </View>
        </View>

        <Text style={[styles.brand, { color: themeColor }]}>
          {isPatron ? 'MoSeva' : 'MoSeva Partner'}
        </Text>
        
        <Text style={styles.subtitle}>
          {isPatron 
            ? 'Join the community of verified professionals' 
            : 'Grow your business with premium requests'}
        </Text>

        {/* Action Panel */}
        <View style={styles.card}>
          {/* Social Signups - Primary Action */}
          <TouchableOpacity 
            style={[styles.socialButton, styles.googleButton]} 
            onPress={handleGoogleSignup} 
            disabled={loading || googleLoading || appleLoading}
            activeOpacity={0.9}
          >
            {googleLoading ? (
              <ActivityIndicator color="#111827" />
            ) : (
              <>
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.googleButtonText}>Sign Up with Google</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.socialButton, styles.appleButton]} 
            onPress={handleAppleSignup} 
            disabled={loading || googleLoading || appleLoading}
            activeOpacity={0.9}
          >
            {appleLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <Text style={styles.appleIcon}></Text>
                <Text style={styles.appleButtonText}>Sign Up with Apple</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or use credentials</Text>
            <View style={styles.divider} />
          </View>

          {/* Form Fields */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={[
                styles.input,
                usernameFocused && { borderColor: themeColor, shadowColor: themeColor, backgroundColor: 'rgba(255,255,255,0.06)' }
              ]}
              placeholder="e.g. johndoe"
              placeholderTextColor="#6b7280"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
              onFocus={() => setUsernameFocused(true)}
              onBlur={() => setUsernameFocused(false)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[
                styles.input,
                emailFocused && { borderColor: themeColor, shadowColor: themeColor, backgroundColor: 'rgba(255,255,255,0.06)' }
              ]}
              placeholder="name@example.com"
              placeholderTextColor="#6b7280"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={[
                styles.input,
                passwordFocused && { borderColor: themeColor, shadowColor: themeColor, backgroundColor: 'rgba(255,255,255,0.06)' }
              ]}
              placeholder="At least 8 characters"
              placeholderTextColor="#6b7280"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
          </View>

          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: themeColor }]} 
            onPress={handleRegister} 
            disabled={loading || googleLoading || appleLoading}
            activeOpacity={0.8}
          >
            {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.primaryButtonText}>Sign Up</Text>}
          </TouchableOpacity>
        </View>

        {/* Footer Navigation */}
        <TouchableOpacity style={styles.footer} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.footerText}>
            Already have an account? <Text style={[styles.footerLink, { color: themeColor }]}>Sign In</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090d16',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  glowBlob1: {
    width: 300,
    height: 300,
    borderRadius: 150,
    position: 'absolute',
    top: -50,
    left: -50,
  },
  glowBlob2: {
    width: 250,
    height: 250,
    borderRadius: 125,
    position: 'absolute',
    bottom: -50,
    right: -50,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 30,
    padding: 4,
    marginBottom: 35,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9ca3af',
  },
  segmentTextActive: {
    color: '#ffffff',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoWrapper: {
    padding: 3,
    borderRadius: 24,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 21,
  },
  brand: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 35,
    lineHeight: 22,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 8,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  googleButton: {
    backgroundColor: '#ffffff',
  },
  googleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ea4335',
  },
  googleButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
  appleButton: {
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  appleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  appleButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  dividerText: {
    color: '#4b5563',
    paddingHorizontal: 12,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 8,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    padding: 16,
    color: '#ffffff',
    fontSize: 16,
  },
  primaryButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  footerText: {
    color: '#6b7280',
    fontSize: 14,
  },
  footerLink: {
    fontWeight: '700',
  },
});
