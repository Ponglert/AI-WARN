import React, {useState, useContext} from "react";
import { useFocusEffect  } from '@react-navigation/native';
import { Stack, Center, Button, VStack, Divider, NativeBaseProvider,
    Avatar, Text,Icon, Box, FlatList,HStack,Spacer } from "native-base";
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
    
import { AuthContext } from "../context";

const Profile = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const [img_user, setimg_user] = useState(Store.UrlAPIImage() + "aitripimage/user.png");
    const [name_user, setname_user] = useState('');
    const [email_user, setemail_user] = useState("");
    const data = [
        {
            id: "1",
            MenuName: "Edit Profile",
            IconName: "person",
            colorName: "amber.500",
        },{
        id: "2",
        MenuName: "Change password",
        IconName: "key",
        colorName: "tertiary.500",
        }, {
        id: "3",
        MenuName: "Location",
        IconName: "location",
        colorName: "primary.500",
        },{
            id: "4",
            MenuName: "Knowledge about AI-WARN",
            IconName: "information-circle",
            colorName: "purple.500",
        },{
            id: "5",
            MenuName: "Privacy Policy",
            IconName: "shield-checkmark",
            colorName: "warning.500",
        }
    ];

    useFocusEffect(
        React.useCallback(() => {
            usergethealth();
            return () => {
                cleanall();
            };
        }, [])
    );

    const usergethealth = () => {
        setname_user(global.name_usern);
        setimg_user(global.img_usern);
        setemail_user(global.email_usern);
    };

    function cleanall(){
        setname_user('');
        setemail_user('');
        setimg_user(Store.UrlAPIImage() + "aitripimage/user.png");
    }
  
    const getItem = (name) => {
        if(name == "1"){
            navigation.navigate('ProfileEdit');
        }else if(name == "2"){
            navigation.navigate('ChangePass');
        }else if(name == "3"){
            navigation.navigate('Gmap', {
                id_place: "0",
            });
        }else if(name == "4"){
            navigation.navigate('Aboutapp');
        }else if(name == "5"){
            Linking.openURL(Store.UrlAPIImage()+"PrivacyPolicy.html");
        }
    }
    
    const userlogout = () => {
        setAuthState({
            Token_user: '',
            signedIn: false
        });
        global.Token_userall = '';
        global.signedInall = false;
        AsyncStorage.removeItem(Store.AsyncKey());
    }
    return (
        <NativeBaseProvider>
        <Center flex={1} w="100%">
            <VStack space="1" mt="1" px="1">
            <VStack alignItems="center" space="1" mb="2">
                <Avatar bg="green.500" size="xl"  source={{
                    uri: img_user}}>
                    IM
                </Avatar>
                <Text bold fontSize="xl" isTruncated maxW="300" >{name_user}</Text>
                <Text fontSize="md" isTruncated maxW="300" >{email_user}</Text>
            </VStack>
            
            <Divider />

            <FlatList data={data} renderItem={({
                item
                }) => <Box borderBottomWidth="1" _dark={{
                borderColor: "muted.50"
                }} borderColor="muted.800" pl={["0", "4"]} pr={["0", "5"]} py="2">
            <HStack space={[2, 3]} justifyContent="space-between" >
                <Center size="md" bg={item.colorName} rounded="xl" _text={{
                color: "warmGray.50",
                fontWeight: "medium"
                }} shadow={"3"}>
                    <Icon as={Ionicons} size="10" name={item.IconName} color="coolGray.800" _dark={{
                        color: "warmGray.50"
                    }} onPress={()=> getItem(item.id)} />
                </Center>
                <Stack direction="row" mb="0.5" mt="3" w="60%" space={1}>
                    <Text fontSize="lg" maxW="300" onPress={()=> getItem(item.id)}  >{item.MenuName}</Text>
                </Stack>
                <Icon as={Ionicons} mt="3" size="8" name="arrow-forward" color="coolGray.800" _dark={{
                        color: "warmGray.50"
                }} onPress={()=> getItem(item.id)} />
              <Spacer />
              
            </HStack>
          </Box>} keyExtractor={item => item.id} />
          <Center mb="1" mt="3">
            <Button w="40%" size="lg" bg="info.500" onPress={userlogout} 
              leftIcon={ <Icon as={Ionicons} size="8" name="log-out-outline" color="coolGray.800" _dark={{
                color: "warmGray.50"
                }} />} 
            >Sign out
            </Button>
        </Center>
          
        </VStack>
        
        </Center>
        </NativeBaseProvider>
    )
};
export default Profile;
