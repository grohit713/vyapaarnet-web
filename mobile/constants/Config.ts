import { Platform } from 'react-native';

// Use host machine IP for emulator/device connectivity
// For Android Emulator: 10.0.2.2
// For iOS Simulator: localhost
// For Real Device: Your computer's local IP (e.g. 192.168.1.XX)
const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:5000',
  ios: 'http://localhost:5000',
  default: 'http://localhost:5000',
});

export default {
  API_BASE_URL,
};
