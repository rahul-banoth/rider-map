import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';

// Static data for the riders
const riders = [
  { id: '1', name: 'Alex', rating: 4.8, latitude: 37.785, longitude: -122.42 },
  { id: '2', name: 'Brian', rating: 4.5, latitude: 37.779, longitude: -122.44 },
  { id: '3', name: 'Chris', rating: 4.9, latitude: 37.772, longitude: -122.43 },
];

export default function App() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // useEffect hook to get user location on component mount
  useEffect(() => {
    (async () => {
      // Request permission to access location
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      // Start watching the user's position for real-time updates
      let locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 10, // Update location every 10 meters
        },
        (currentLocation) => {
          setLocation(currentLocation);
        }
      );

      // Clean up the subscription when the component unmounts
      return () => {
        if (locationSubscription) {
          locationSubscription.remove();
        }
      };
    })();
  }, []); // Empty dependency array means this runs once on mount

  return (
    <View style={styles.container}>
      {/* Conditionally render the map once location is available */}
      {location ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          showsUserLocation={true} // Display a blue dot for the user's location
          followsUserLocation={true} // Automatically center the map on the user's location
        >
          {/* Render markers for each rider */}
          {riders.map((rider) => (
            <Marker
              key={rider.id}
              coordinate={{ latitude: rider.latitude, longitude: rider.longitude }}
              title={rider.name} // This will be the title in the default callout
            >
              {/* Custom callout for more detailed information */}
              <Callout>
                <View style={styles.calloutContainer}>
                  <Text style={styles.riderName}>{rider.name}</Text>
                  <Text>Rating: {rider.rating}</Text>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
      ) : (
        // Display a loading message while waiting for location data
        <View style={styles.loadingContainer}>
          <Text>{errorMsg || 'Waiting for location...'}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calloutContainer: {
    width: 150,
    padding: 5,
  },
  riderName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
});