import React, {useState, useContext, useEffect } from "react";
import { useFocusEffect, useIsFocused  } from '@react-navigation/native';
import MapView, {Marker,Callout} from 'react-native-maps';
import {StyleSheet, View,Text} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import Geocoder from 'react-native-geocoding';
    
import { AuthContext } from "../context";

const TIMEOUT_DURATION = 12000; // 12 seconds

function fetchWithTimeout(url, options) {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), TIMEOUT_DURATION)
    ),
  ]);
}

const DirectGmap = ({route}) => {
    Geocoder.init(Store.GoogleAPI()); // use a valid API key
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'getidplace.php';
    var id_place;
    const [region, setregion] = useState({
      latitude: 15.244500568278967,
      longitude: 104.8481425726826,
      latitudeDelta: 0.03,
      longitudeDelta: 0.005,
    });
    const [list_place, setlist_place] = useState([]);
    const [name_user, setname_user] = useState('');
    const [address_user, setaddress_user] = useState('');
    const [latfrom, setlatfrom] = useState(15.244500568278967);
    const [lngfrom, setlngfrom] = useState(104.8481425726826);
    const isFocused = useIsFocused();

    const getidplace = () => {
      var details = {
          'id_place': id_place,
          'Token_user': authState.Token_user,
      };
      if(details.Token_user != ''){
          var formBody = [];
          for (var property in details) {
          var encodedKey = encodeURIComponent(property);
          var encodedValue = encodeURIComponent(details[property]);
          formBody.push(encodedKey + "=" + encodedValue);
          }
          formBody = formBody.join("&");

          fetchWithTimeout( urlapi,{
              method: 'POST',
              headers: {
                  "Content-Type": "application/x-www-form-urlencoded",
              },
              body: formBody,
          }).then((response) => response.json())
          .then((responseData) => {
              if(responseData.success_msg == "1"){
                let places = responseData.data;
                setlist_place(places);
                places.forEach((place) => {
                  if(place.Destination == "1"){
                    setregion({
                      latitude: parseFloat(place.lat_place),
                      longitude: parseFloat(place.lng_place),
                      latitudeDelta: 0.005,
                      longitudeDelta: 0.005,
                    });
                  }
                });
              }
          })
          .catch((error) => console.error(error))
          .finally(() => {
              console.log("get place Finally");
          });
        }
    };

    const placegetlatlng = () => {
        if(id_place != '0'){
          getidplace();
        }
        Geolocation.getCurrentPosition(
          position => {
            if(position){
              setname_user('Your location');
              setlatfrom(position.coords.latitude);
              setlngfrom(position.coords.longitude);
              if(id_place == '0'){
                setregion({
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  latitudeDelta: 0.005,
                  longitudeDelta: 0.005,
                });
              }
              var desc = position.coords.latitude.toString() + ',' + position.coords.longitude.toString();
              setaddress_user(desc);
              
            }
          },
          error => {
            // See error code charts below.
            console.log(error.code, error.message);
          },
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
        );
    };

    const getimageplace = (Destination) => {
      var nameicon = "";
      if(Destination == "1"){
        nameicon = "green";
      }else{
        nameicon = "red";
      }
      return nameicon;
    };


    function cleanall(){
      setregion({
        latitude: 15.244500568278967,
        longitude: 104.8481425726826,
        latitudeDelta: 0.03,
        longitudeDelta: 0.005,
      });
      setlist_place([]);
      setname_user('');
      setaddress_user('');
      setlatfrom(15.244500568278967);
      setlngfrom(104.8481425726826);
    }


    useEffect(()=>{
      if (isFocused) {
        id_place = route.params.id_place;
        placegetlatlng();
      }
    },[isFocused]);

    useFocusEffect(
      React.useCallback(() => {
        //placegetlatlng();
        return () => {
          cleanall();
        };
      }, [])
    );
        
    return (
    <View style={styles.container}>
        <MapView
        style={styles.mapStyle}
        initialRegion={region}
        region={region}
        customMapStyle={mapStyle}
        >
        {list_place[0] != null && list_place.map((marker, index) => (
            <Marker
                key = {index}
                coordinate = {{
                    latitude: parseFloat(marker.lat_place),
                    longitude: parseFloat(marker.lng_place)
                }}
                pinColor={getimageplace(marker.Destination)}
            >
            <Callout>
              <View>
                <Text style={styles.titleText}>Name: {marker.name_place}</Text>
                <Text style={styles.decText}>Type:  {marker.name_placeType}</Text>
                <Text style={styles.decText}>Coordinates: {marker.lat_place.toString()},{marker.lng_place.toString()}</Text>
              </View>
            </Callout>
            </Marker>
          ))
        }
        <Marker
                coordinate = {{
                    latitude: latfrom,
                    longitude: lngfrom
                }}
                pinColor='blue'
        >
          <Callout>
            <View>
              <Text style={styles.titleText}>Name: {name_user}</Text>
              <Text style={styles.decText}>Coordinates: {address_user}</Text>
            </View>
          </Callout>
        </Marker>
        </MapView>
    </View>
    
    )
};
const mapStyle = [
    {elementType: 'geometry', stylers: [{color: '#242f3e'}]},
    {elementType: 'labels.text.fill', stylers: [{color: '#746855'}]},
    {elementType: 'labels.text.stroke', stylers: [{color: '#242f3e'}]},
    {
      featureType: 'administrative.locality',
      elementType: 'labels.text.fill',
      stylers: [{color: '#d59563'}],
    },
    {
      featureType: 'poi',
      elementType: 'labels.text.fill',
      stylers: [{color: '#d59563'}],
    },
    {
      featureType: 'poi.park',
      elementType: 'geometry',
      stylers: [{color: '#263c3f'}],
    },
    {
      featureType: 'poi.park',
      elementType: 'labels.text.fill',
      stylers: [{color: '#6b9a76'}],
    },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{color: '#38414e'}],
    },
    {
      featureType: 'road',
      elementType: 'geometry.stroke',
      stylers: [{color: '#212a37'}],
    },
    {
      featureType: 'road',
      elementType: 'labels.text.fill',
      stylers: [{color: '#9ca5b3'}],
    },
    {
      featureType: 'road.highway',
      elementType: 'geometry',
      stylers: [{color: '#746855'}],
    },
    {
      featureType: 'road.highway',
      elementType: 'geometry.stroke',
      stylers: [{color: '#1f2835'}],
    },
    {
      featureType: 'road.highway',
      elementType: 'labels.text.fill',
      stylers: [{color: '#f3d19c'}],
    },
    {
      featureType: 'transit',
      elementType: 'geometry',
      stylers: [{color: '#2f3948'}],
    },
    {
      featureType: 'transit.station',
      elementType: 'labels.text.fill',
      stylers: [{color: '#d59563'}],
    },
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{color: '#17263c'}],
    },
    {
      featureType: 'water',
      elementType: 'labels.text.fill',
      stylers: [{color: '#515c6d'}],
    },
    {
      featureType: 'water',
      elementType: 'labels.text.stroke',
      stylers: [{color: '#17263c'}],
    },
  ];
  const styles = StyleSheet.create({
    container: {
      ...StyleSheet.absoluteFillObject,
      flex: 1,
      justifyContent: "flex-end",
      alignItems: "center",
    },
    mapStyle: {
      ...StyleSheet.absoluteFillObject,
    },
    titleText: {
      fontSize: 14,
      fontWeight: 'bold',
      color: 'black',
    },
    decText: {
      fontSize: 14,
      color: 'black',
    },
  });


export default DirectGmap;
