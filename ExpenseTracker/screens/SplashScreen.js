import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 1000, useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1, tension: 50, friction: 7, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 800, useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <Animated.View style={[
        styles.logoContainer,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
      ]}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>💰</Text>
        </View>
        <Animated.View style={{ transform: [{ translateY: slideAnim }], opacity: fadeAnim }}>
          <Text style={styles.appName}>ExpenseTracker</Text>
          <Text style={styles.tagline}>Smart Money Management</Text>
        </Animated.View>
      </Animated.View>

      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <View style={styles.dotsContainer}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.footerText}>Loading your finances...</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#1B4332',
    justifyContent: 'center', alignItems: 'center',
  },
  circle1: {
    position: 'absolute', width: 300, height: 300,
    borderRadius: 150, backgroundColor: '#2E8B57',
    top: -80, right: -80, opacity: 0.4,
  },
  circle2: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: 100, backgroundColor: '#95D5B2',
    bottom: -50, left: -50, opacity: 0.2,
  },
  logoContainer: { alignItems: 'center', marginBottom: 60 },
  logoBox: {
    width: 100, height: 100, borderRadius: 28,
    backgroundColor: '#2E8B57', justifyContent: 'center',
    alignItems: 'center', marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
  },
  logoIcon: { fontSize: 48 },
  appName: {
    fontSize: 32, fontWeight: 'bold',
    color: '#F8F9FA', textAlign: 'center', letterSpacing: 1,
  },
  tagline: {
    fontSize: 14, color: '#95D5B2',
    textAlign: 'center', marginTop: 6, letterSpacing: 2,
  },
  footer: { position: 'absolute', bottom: 60, alignItems: 'center' },
  dotsContainer: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#2E8B57',
  },
  dotActive: { backgroundColor: '#95D5B2', width: 24 },
  footerText: { color: '#95D5B2', fontSize: 13, letterSpacing: 1 },
});