import { View, StyleSheet } from 'react-native';
import LicenseList from '../../components/LicenseList';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <LicenseList />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
