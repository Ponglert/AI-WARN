import React, {useState, useContext} from "react";
import { useFocusEffect  } from '@react-navigation/native';
import { Box, Text, VStack, FormControl, Input, 
    Select, Button, ScrollView, Center, CheckIcon, 
    Alert, HStack, IconButton, CloseIcon,  WarningOutlineIcon, 
    Spinner, AlertDialog,Avatar,Stack,Modal,
    NativeBaseProvider } from "native-base";
import DateTimePicker from '@react-native-community/datetimepicker';
import {
    launchCamera,
    launchImageLibrary
} from 'react-native-image-picker';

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

const ProfileEdit = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'edituser.php';
    const [img_user, setimg_user] = useState(Store.UrlAPIImage() + "aitripimage/user.png");
    const [modal_camera, setmodal_camera] = useState(false);
    
    const [email_usern, setemail_usern] = useState("");
    const [name_user, setname_user] = useState("");
    const [sex_user, setsex_user] = useState("");
    const [phone_user, setphone_user] = useState("");
    const [birth_user, setbirth_user] = useState('');
    const [date, setDate] = useState(new Date());
    const [mode, setMode] = useState('date');
    const [show, setShow] = useState(false);
    const [weight_user, setweight_user] = useState("");
    const [height_user, setheight_user] = useState("");
    const [blood_user, setblood_user] = useState("");
    const [img_File, setimg_File] = useState(null);
    const [showalet, setshowalet] = useState(false);
    const [message, setmessage] = useState('');
    const [alet_succ, setalet_succ] = useState(false);
    const [cloading, setcloading] = useState(false);

    const [isname_user, setisname_user] = useState(false);
    const [issex_user, setissex_user] = useState(false);
    const [isphone_user, setisphone_user] = useState(false);
    const [isbirth_user, setisbirth_user] = useState(false);
    const [isweight_user, setisweight_user] = useState(false);
    const [isheight_user, setisheight_user] = useState(false);
    const [isblood_user, setisblood_user] = useState(false);

    const onChangeNameuser = (value) => setname_user(value);
    const onChangeSexuser = (value) => setsex_user(value);
    const onChangePhoneuser = (value) => setphone_user(value);
    const onChangeWeightuser = (value) => setweight_user(value);
    const onChangeHeightuser = (value) => setheight_user(value);
    const onChangeBlooduser = (value) => setblood_user(value);

    useFocusEffect(
        React.useCallback(() => {
            usergethealth();
            return () => {
                cleanall();
            };
        }, [])
    );

    const usergethealth = () => {
        setemail_usern(global.email_usern);
        setname_user(global.name_usern);
        setsex_user(global.sex_usern);
        setphone_user(global.phone_usern);
        setbirth_user(global.birth_usern);
        let sdate = global.birth_usern + "T00:00:00.000Z"; 
        setDate(new Date(sdate));
        setweight_user(global.weight_usern.toString());
        setheight_user(global.height_usern.toString());
        setblood_user(global.blood_usern);
        setimg_user(global.img_usern);
    };
    function cleanall(){
        setemail_usern('');
        setname_user('');
        setsex_user('');
        setphone_user('');
        setbirth_user('');
        setweight_user('');
        setheight_user('');
        setblood_user('');
        setimg_user(Store.UrlAPIImage() + "aitripimage/user.png");

    }
    const onChange = (event, selectedDate) => {
        const currentDate = selectedDate || date;
        setShow(false);
        setDate(currentDate);

        let tempDate = new Date(currentDate);
        let fDate = tempDate.getFullYear() + '-' + (tempDate.getMonth() + 1) + '-' + tempDate.getDate();
        setbirth_user(fDate);
    }
    
      const showMode = (currentMode) => {
        /*if (Platform.OS === 'android') {
            setShow(true);
            // for iOS, add a button that closes the picker
        }*/
        setShow(true);
        setMode(currentMode);
      }
      const showDatepicker = () => {
        showMode('date');
      }



    const useredit = async () => {
        setalet_succ(false);
        var cisinvails = false;
        
        if(name_user == ''){
            setisname_user(true);
            cisinvails = true;
        }else{
            setisname_user(false);
        }
        if(sex_user == ''){
            setissex_user(true);
            cisinvails = true;
        }else{
            setissex_user(false);
        }
        if(phone_user == ''){
            setisphone_user(true);
            cisinvails = true;
        }else{
            setisphone_user(false);
        }
        if(birth_user == ''){
            setisbirth_user(true);
            cisinvails = true;
        }else{
            setisbirth_user(false);
        }
        if(weight_user == ''){
            setisweight_user(true);
            cisinvails = true;
        }else{
            setisweight_user(false);
        }
        if(height_user == ''){
            setisheight_user(true);
            cisinvails = true;
        }else{
            setisheight_user(false);
        }
        if(blood_user == ''){
            setisblood_user(true);
            cisinvails = true;
        }else{
            setisblood_user(false);
        }
        if(cisinvails){ return;}
        setcloading(true);

        const details = new FormData();
        details.append('img_user', img_File);
        details.append('name_user', name_user);
        details.append('sex_user', sex_user);
        details.append('phone_user', phone_user);
        details.append('birth_user', birth_user);
        details.append('weight_user', weight_user);
        details.append('height_user', height_user);
        details.append('blood_user', blood_user);
        details.append('Token_user', authState.Token_user);
        
        await fetchWithTimeout( urlapi,{
            method: 'POST',
            body: details,
            headers: {
                'Content-Type': 'multipart/form-data;',
            },
        })
        .then((response) => response.json())
        .then((responseData) => {
          if(responseData.success_msg == "1"){
            setshowalet(false);
            global.name_usern = responseData.data.name_user;
            global.sex_usern = responseData.data.sex_user;
            global.phone_usern = responseData.data.phone_user;
            global.birth_usern = responseData.data.birth_user;
            global.age_usern = Number(responseData.data.age_user);
            global.weight_usern = Number(responseData.data.weight_user);
            global.height_usern = Number(responseData.data.height_user);
            global.blood_usern = responseData.data.blood_user;
            global.img_usern = Store.UrlAPIImage() + responseData.data.img_user;
            navigation.goBack();
          }else if(responseData.success_msg == "0"){
            setmessage(responseData.message);
            setshowalet(true);
          }else if(responseData.success_msg == "-1"){
            setmessage(responseData.message);
            setshowalet(true);
          }
        })
        .catch((error) => {
            setmessage('Server could not be processed at this time.');
            setshowalet(true);
            console.error(error);
        })
        .finally(() => {
            setcloading(false);
            console.log("get finally");
        });
    }

    const captureImage = async () => {
        let options = {
          mediaType: 'photo',
          maxWidth: 600,
          maxHeight: 600,
          quality: 1,
          videoQuality: 'low',
          durationLimit: 30, //Video max duration in seconds
          saveToPhotos: true,
        };
        launchCamera(options, (response) => {
        console.log('Response = ', response);
        if (response.didCancel) {
            alert('User cancelled camera picker');
            return;
        } else if (response.errorCode == 'camera_unavailable') {
            alert('Camera not available on device');
            return;
        } else if (response.errorCode == 'permission') {
            alert('Permission not satisfied');
            return;
        } else if (response.errorCode == 'others') {
            alert(response.errorMessage);
            return;
        }else{
            setimg_user(response.assets[0].uri);
            setimg_File({
                uri: response.assets[0].uri,
                type: response.assets[0].type,
                name: response.assets[0].fileName ,
                size: response.assets[0].fileSize
            });
        }
        setmodal_camera(false)
        });
    };
    const chooseFile = () => {
        let options = {
          mediaType: 'photo',
          maxWidth: 600,
          maxHeight: 600,
          quality: 1,
        };
        launchImageLibrary(options, (response) => {
    
          if (response.didCancel) {
            alert('User cancelled camera picker');
            return;
          } else if (response.errorCode == 'camera_unavailable') {
            alert('Camera not available on device');
            return;
          } else if (response.errorCode == 'permission') {
            alert('Permission not satisfied');
            return;
          } else if (response.errorCode == 'others') {
            alert(response.errorMessage);
            return;
          }else{
            setimg_user(response.assets[0].uri);
            setimg_File({
                uri: response.assets[0].uri,
                type: response.assets[0].type,
                name: response.assets[0].fileName ,
                size: response.assets[0].fileSize
            });
          }
          setmodal_camera(false)
        });
    };

    const onEdit = () => {
        setalet_succ(true);
    };
    const onCloseEdit = () => setalet_succ(false);

    const onClosecloading = () => setcloading(false);

    

    return (
        <NativeBaseProvider>
        <ScrollView>
        <Center flex={1}  w="100%">
            <Box safeArea p="1" w="90%" maxW="300" py="8">
                <VStack space={1} mt="1">
                <FormControl>
                    <FormControl.Label>Email ID (อีเมล์)</FormControl.Label>
                    <Input size="lg" type = "text" variant="filled" 
                    value={email_usern} isReadOnly
                    />
                </FormControl>
                
                <FormControl isRequired isInvalid={isname_user}>
                    <FormControl.Label>First name - Sure name (ชื่อ - นามสกุล)</FormControl.Label>
                    <Input size="lg" type = "text"  variant="underlined" 
                    value={name_user} onChangeText={value => onChangeNameuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your first and sure name are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isphone_user}>
                    <FormControl.Label>Mobile number (เบอร์มือถือ)</FormControl.Label>
                    <Input size="lg" keyboardType = 'numeric' variant="underlined" 
                    value={phone_user} onChangeText={value => onChangePhoneuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your mobile number are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isbirth_user}>
                    <FormControl.Label>Birthday (วันเกิด)</FormControl.Label>
                    <Input size="lg" type = "text" variant="underlined" value = {birth_user} isReadOnly py="0" InputRightElement={<Button size="lg"  onPress={showDatepicker}>
                    Select
          </Button>} placeholder="yyyy-mm-dd" />
                    {show && (
                        <DateTimePicker
                        testID='dateTimPicker'
                        value={date}
                        mode={mode}
                        is24Hour={true}
                        onChange={onChange}

                    />)}
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your birthday are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={issex_user}>
                    <FormControl.Label>Gender (เพศ)</FormControl.Label>
                    <Select size="lg" selectedValue={sex_user} accessibilityLabel="เลือกเพศ" placeholder="เลือกเพศ" _selectedItem={{
                    bg: "teal.600",
                    endIcon: <CheckIcon size="3"  />
                    }} mt={1} onValueChange={value => onChangeSexuser(value)} >
                        <Select.Item label="Male" value="Male" /> 
                        <Select.Item label="Female" value="Female" />
                    </Select>
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your gender are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isweight_user}>
                    <FormControl.Label>Weight (kg) (น้ำหนัก)</FormControl.Label>
                    <Input size="lg" keyboardType = 'numeric' variant="underlined" 
                    value={weight_user} onChangeText={value => onChangeWeightuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your weight are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isheight_user}>
                    <FormControl.Label>Height (cm) (ส่วนสูง)</FormControl.Label>
                    <Input size="lg" keyboardType = 'numeric' variant="underlined" 
                    value={height_user} onChangeText={value => onChangeHeightuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your height are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isblood_user}>
                    <FormControl.Label>Blood type (กรุ๊ปเลือด)</FormControl.Label>
                    <Select size="lg" selectedValue={blood_user} accessibilityLabel="เลือกกรุ๊ปเลือด" placeholder="เลือกกรุ๊ปเลือด" _selectedItem={{
                        bg: "teal.600",
                        endIcon: <CheckIcon size="3" />
                    }} mt={1} onValueChange={value => onChangeBlooduser(value)}>
                            <Select.Item label="A" value="A" /> 
                            <Select.Item label="B" value="B" />
                            <Select.Item label="AB" value="AB" />
                            <Select.Item label="O" value="O" />
                    </Select>
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your blood type are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired >
                    <FormControl.Label>Avatar (รูปประจำตัว)</FormControl.Label>
                    <Center>
                    <Avatar bg="green.500" size="2xl" source={{
                        uri: img_user}}>
                        IM
                    </Avatar>
                        <Stack direction="row"  space={1}>
                            <Button borderRadius="full" onPress={() => setmodal_camera(true)} colorScheme="secondary" >
                                Edit avatar
                            </Button>
                        </Stack>
                    </Center>
                </FormControl>
                {showalet && <Box w="100%" alignItems="center">
                    <Alert maxW="300" status="error">
                    <VStack space={1} flexShrink={1} w="100%">
                        <HStack flexShrink={1} space={2} alignItems="center" justifyContent="space-between">
                        <HStack flexShrink={1} space={2} alignItems="center">
                            <Alert.Icon />
                            <Text fontSize="md" fontWeight="medium" _dark={{
                            color: "coolGray.800"
                        }}>
                            Please try again.
                            </Text>
                        </HStack>
                        <IconButton variant="unstyled" _focus={{
                        borderWidth: 0
                        }} icon={<CloseIcon size="3" />} _icon={{
                        color: "coolGray.600"
                        }} onPress={() => setshowalet(false)} />
                        </HStack>
                        <Box pl="6" _dark={{
                        _text: {
                        color: "coolGray.600"
                        }
                    }}>
                        {message}
                        </Box>
                    </VStack>
                    </Alert>
                </Box>
                }
              
                <Button size={"lg"} mt="3" mb="2" colorScheme="indigo" onPress={onEdit}  >
                    Edit
                </Button>
                </VStack>
            </Box>
            <AlertDialog isOpen={alet_succ} >
            <AlertDialog.Content>
            <AlertDialog.Header>Confirm Edit</AlertDialog.Header>
            <AlertDialog.Body>
                Please click confirm if you need to edit your information.
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="secondary"  onPress={onCloseEdit} >
                    Cancel
                </Button>
                <Button colorScheme="success" onPress={useredit}>
                    Confirm
                </Button>
                </Button.Group>
            </AlertDialog.Footer>
            </AlertDialog.Content>
            </AlertDialog>
            <Modal isOpen={modal_camera} onClose={() => setmodal_camera(false)} size="lg">
                <Modal.Content maxWidth="350">
                <Modal.CloseButton />
                <Modal.Header>Choose image source</Modal.Header>
                <Modal.Body>
                    <VStack space={3}>
                    <Button flex="1" onPress={captureImage} colorScheme="info">
                    Launch Camera
                    </Button>
                    <Button flex="1" onPress={chooseFile} colorScheme="secondary">
                    Choose Image
                    </Button>
                    </VStack>
                </Modal.Body>
                </Modal.Content>
            </Modal>

            <AlertDialog isOpen={cloading} onClose={onClosecloading}>
            <AlertDialog.Content>
            <AlertDialog.CloseButton />
            <AlertDialog.Header>Please wait...</AlertDialog.Header>
            <AlertDialog.Body>
                <HStack  space={2}>
                    <Spinner color="primary.500" size="lg" />
                    <Text fontSize="lg">Loading...</Text>
                </HStack >
            </AlertDialog.Body>
            <AlertDialog.Footer>
            </AlertDialog.Footer>
            </AlertDialog.Content>
            </AlertDialog>
        </Center>
        </ScrollView>
        </NativeBaseProvider>
    )
};
export default ProfileEdit;
