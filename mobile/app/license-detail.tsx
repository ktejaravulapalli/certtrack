import { useLocalSearchParams } from 'expo-router';
import LicenseDetail from '../components/LicenseDetail';

export default function LicenseDetailScreen() {
    // Expo Router params are strings/arrays.
    const params = useLocalSearchParams();

    // Construct the license object from flat params
    const license = {
        name: params.name,
        provider: params.provider,
        expiration_date: params.expiration_date,
        status: params.status,
    };

    return <LicenseDetail license={license} />;
}
