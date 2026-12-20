import React, {useEffect, useState, useContext} from "react";
import { Box, FlatList, HStack, VStack,Image,Input,
    IconButton,Select,CheckIcon,Link,
    Text, Spacer, NativeBaseProvider } from "native-base";
import Ionicons from 'react-native-vector-icons/Ionicons';
    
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

const PlaceList = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'getnameplace.php';
    const [list_place, setlist_place] = useState([]);
    const [name_place, setname_place] = useState('');
    const [id_placeType, setid_placeType] = useState('3');
    const [img_place1, setimg_place1] = useState(Store.UrlAPIImage() + "aitripimage/image_available.png");
    useEffect(()=>{
        getplace();
    },[]);

    const sortAsc = (arr, field) => {
        return arr.sort((a, b) => {
          if (a[field] > b[field]) { return 1; }
          if (b[field] > a[field]) { return -1; }
          return 0;
        })
    }

    const getplace = () => {
        let details = {
            'name_place': name_place,
            'latLng_user': global.lat_user.toString() + "," + global.Lng_user.toString(),
            'id_placeType': id_placeType,
            'Token_user': authState.Token_user,
        };
        if(details.Token_user != ''){
            let formBody = [];
            for (let property in details) {
                let encodedKey = encodeURIComponent(property);
                let encodedValue = encodeURIComponent(details[property]);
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
                    //console.log(responseData.data);
                    let datajson = sortAsc(responseData.data,"dis");
                    setlist_place(datajson);
                }
            })
            .catch((error) => console.error(error))
            .finally(() => {
                console.log("get place Finally");
            });
        }
    };

    const handelDetail = (item) =>{
        navigation.navigate('PlaceDetail', {
            id_place: item,
        });
    }
  
    const onChangeName_place = (value) => setname_place(value);
    const onChangePlaceType = (value) => setid_placeType(value);
    
    return (
        <NativeBaseProvider>
        <Box mt="1" px="2" w="100%" bg="purple.100">
            <HStack space={1} justifyContent="space-between">
                <Select size="lg" w="150" maxW="300" selectedValue={id_placeType} accessibilityLabel="Type" placeholder="Type" _selectedItem={{
                    bg: "teal.600",
                    endIcon: <CheckIcon size="3"  />
                    }} mt={1} onValueChange={value => onChangePlaceType(value)} >
                        <Select.Item label="Attractions" value="3" />
                        <Select.Item label="Restaurants and Attractions" value="5" />
                        <Select.Item label="Restaurants" value="4" />
                        <Select.Item label="Hospitals" value="1" />
                        <Select.Item label="Hotels" value="6" />
                        <Select.Item label="Stores" value="2" />
                </Select>
                <Input size="lg" w="60%" maxW="300" type = "text" value = {name_place}  py="0" InputRightElement={
                <IconButton colorScheme="indigo" variant="solid" _icon={{
                    as: Ionicons,
                    name: "search"
                }} onPress={getplace} />} placeholder="Location name" onChangeText={value => onChangeName_place(value)} />
            </HStack>
        
            <FlatList mb="10" data={list_place}
            renderItem={({ item }) => 
            <Box borderBottomWidth="1" _dark={{
                borderColor: "muted.50"
            }} borderColor="muted.800" pl={["0", "4"]} pr={["0", "5"]} py="2">
                <HStack space={[2, 3]} justifyContent="space-between">
                     <Image source={{
                        uri: item.img_place1 == '' ?  img_place1 : Store.UrlAPIImage() + item.img_place1
                        }} alt="Alternate Text" size="lg" />
                    <VStack>
                        <Text fontSize="md" maxW="300" w="90%" _dark={{
                            color: "warmGray.50"
                        }} color="coolGray.800" bold>
                            {item.name_place}
                        </Text>
                        <Text fontSize="sm" maxW="300" w="90%" color="coolGray.600" _dark={{
                            color: "warmGray.200"
                        }}>
                            {item.address_place}
                        </Text>
                        
                        <HStack space={1} justifyContent="space-between">
                            <Text fontSize="sm" maxW="300" w="50%" color="coolGray.600" _dark={{
                                color: "warmGray.200"
                            }}>
                                {"Distance: " + item.dis.toFixed(2) + " (km)"}
                            </Text>
                            <Link _text={{
                                color: "indigo.500",
                                fontWeight: "medium",
                                fontSize: "md"
                            }} maxW="300" w="25%" onPress={()=>handelDetail(item.id_place)} >
                                More
                            </Link>
                        </HStack>
                    </VStack>
                    <Spacer />
                </HStack>
            </Box>
            } keyExtractor={item => item.id_place}
            />
        </Box>

        </NativeBaseProvider>
    )
};
export default PlaceList;
