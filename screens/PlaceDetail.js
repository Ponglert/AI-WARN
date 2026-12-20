import React, {useEffect, useState, useContext} from "react";
import { HStack, VStack,Divider,Link,ScrollView,Box,Center,Stack,Icon,
    Spinner,AlertDialog,
    Text, NativeBaseProvider } from "native-base";
import { SliderBox } from 'react-native-image-slider-box';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment';
    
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

const PlaceDetail = ({navigation, route}) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'getdetailplace.php';
    const urlweather = Store.WeatherAPI();
    const weathertoken = 'Bearer ' + Store.WeatherToken();
    var id_place = route.params.id_place;
    const [images, setImages] = useState([]);
    const [weathers, setweathers] = useState(null);
    const [name_place, setname_place] = useState('');
    const [name_placeType, setname_placeType] = useState('');
    var lat_place = 0.0;
    var lng_place = 0.0;
    const [latLng_place, setlatLng_place] = useState('');
    const [address_place, setaddress_place] = useState('');
    const [detail_place, setdetail_place] = useState('');
    const [tel_place, settel_place] = useState('');
    const [dis, setdis] = useState(0.0);
    const [listplace, setlistplace] = useState(null);
    const [pheatindex, setpheatindex] = useState(null);
    const [pheatindexzone, setpheatindexzone] = useState(null);
    const [cloading, setcloading] = useState(true);
    useEffect(()=>{
        getplacedetail();
    },[]);

    const getplacedetail = async  () => {
        let details = {
            'id_place': id_place,
            'latLng_user': global.lat_user.toString() + "," + global.Lng_user.toString(),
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
            
            try{
                const response = await fetchWithTimeout(urlapi,{
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: formBody,
                });
                const responseData = await response.json();
                if(responseData.success_msg == "1"){
                    //console.log(responseData.data);
                    let place = responseData.data;
                    let timages = [];
                    
                    if(place.img_place1 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place1);
                    }
                    if(place.img_place2 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place2);
                    }
                    if(place.img_place3 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place3);
                    }
                    if(place.img_place4 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place4);
                    }
                    if(place.img_place5 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place5);
                    }
                    if(place.img_place6 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place6);
                    }
                    if(place.img_place7 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place7);
                    }
                    if(place.img_place8 != ''){
                        timages.push(Store.UrlAPIImage() + place.img_place8);
                    }
                    setImages(timages);
                    setname_place(place.name_place);
                    setname_placeType(place.name_placeType);
                    lat_place = parseFloat(place.lat_place);
                    lng_place = parseFloat(place.lng_place);
                    setlatLng_place(lat_place.toFixed(9) + "," + lng_place.toFixed(9));
                    setaddress_place(place.address_place);
                    setdetail_place(place.detail_place);
                    settel_place(place.tel_place);
                    setdis(parseFloat(place.dis));
                    setlistplace(place.listplace);
                    getWeather();
                }
            }catch(error){
                console.error(error);
            }finally{
                console.log("get place Finally");
            }
        }
    };
    
    const getWeather = () => {
        let cdate = moment().format('YYYY-MM-DD');
        let ctime = Number(moment().format('HH'));
        let weatherapi = urlweather + 'lat=' + lat_place.toString() + '&' +
        'lon=' + lng_place.toString() + '&' +
        'fields=tc,rh,cond&' +
        'date=' + cdate.toString() + '&' +
        'hour=' + ctime.toString() + '&' +
        'duration=6';
        fetchWithTimeout( weatherapi,{
            method: 'GET',
            headers: {
                "authorization": weathertoken,
            },
        }).then((response) => response.json())
        .then((responseData) => {
            //console.log(JSON.stringify(responseData.WeatherForecasts[0]));
            let datajson = responseData.WeatherForecasts[0].forecasts;
            setweathers(datajson);
            let theatindex = [];
            let theatindexzone = [];

            datajson.forEach((datajson) => {
                let tc = parseFloat(JSON.stringify(datajson.data.tc));
                let rh = parseFloat(JSON.stringify(datajson.data.rh));

                let tf = (1.8*tc) + 32.0;
                let tempHeat_Indexn =  -42.379 + (2.04901523*tf) + (10.14333127*rh) 
                    - (0.22475541*tf*rh) - (0.00683783*tf*tf) 
                    - (0.05481717*rh*rh) + (0.00122874*tf*tf*rh) 
                    + (0.00085282*tf*rh*rh) 
                    - (0.00000199*tf*tf*rh*rh);
                if(rh < 13 && (tf > 80 && tf < 112)){
                    let adjustment = ((13 - rh)/4.0)*Math.sqrt((17-Math.abs(tf-95.0))/17.0);
                    tempHeat_Indexn = tempHeat_Indexn - adjustment;
                }else if(rh > 85 && (tf > 80 && tf < 87)){
                    let adjustment = ((rh-85.0)/10)*((87.0-tf)/5);
                    tempHeat_Indexn = tempHeat_Indexn + adjustment;
                }
                theatindex.push(tempHeat_Indexn);

                let tempheatindexzone = "Comfort";
                if(tempHeat_Indexn >= 80 && tempHeat_Indexn < 90){
                    tempheatindexzone = "Caution";
                }else if(tempHeat_Indexn >= 90 && tempHeat_Indexn < 103){
                    tempheatindexzone = "Extreme Caution";
                }else if(tempHeat_Indexn >= 103 && tempHeat_Indexn <= 124){
                    tempheatindexzone = "Danger";
                }else if(tempHeat_Indexn >= 125){
                    tempheatindexzone = "Extreme Danger";
                }
                theatindexzone.push(tempheatindexzone);
              });
              setpheatindex(theatindex);
              setpheatindexzone(theatindexzone);
        })
        .catch((error) => console.error(error))
        .finally(() => {
            console.log("get Weather finally Place");
            setcloading(false);
        });
      };
    
    const handelMap = (item) =>{
        navigation.navigate('Gmap', {
            id_place: item,
        });
    };
    const getimageicon = (item) => {
        let nameicon = "weather-sunny-off";
        if(item == 1){
          nameicon = "weather-sunny";
        }else if (item == 2){
          nameicon = "weather-partly-cloudy";
        }else if (item == 3){
            nameicon = "weather-cloudy";
        }else if (item == 4){
            nameicon = "weather-cloudy-alert";
        }else if (item == 5){
            nameicon = "weather-partly-rainy";
        }else if (item == 6){
            nameicon = "weather-rainy";
        }else if (item == 7){
            nameicon = "weather-pouring";
        }else if (item == 8){
            nameicon = "weather-lightning-rainy";
        }else if (item == 9){
            nameicon = "weather-snowy-heavy";
        }else if (item == 10){
            nameicon = "weather-snowy";
        }else if (item == 11){
            nameicon = "weather-partly-snowy";
        }else if (item == 12){
            nameicon = "weather-sunny-alert";
        }
        return nameicon;
    };
    const getnameweather = (item) => {
        let name = "Sunny off";
        if(item == 1){
            name = "Clear";
        }else if (item == 2){
            name = "Partly cloudy";
        }else if (item == 3){
            name = "Cloudy";
        }else if (item == 4){
            name = "Overcast";
        }else if (item == 5){
            name = "Light rain";
        }else if (item == 6){
            name = "Moderate rain";
        }else if (item == 7){
            name = "Heavy rain";
        }else if (item == 8){
            name = "Thunderstorm";
        }else if (item == 9){
            name = "Very cold";
        }else if (item == 10){
            name = "Cold";
        }else if (item == 11){
            name = "Cool";
        }else if (item == 12){
            name = "Very hot";
        }
        return name;
    };

    const onClosecloading = () => setcloading(false);
    return (
        <NativeBaseProvider>
            <Center flex={1} mt="1" px="2" w="100%" bg="purple.100">
            <ScrollView>
                <VStack space={1} >
                    <SliderBox 
                        images={images}
                        sliderBoxHeight={250}
                        dotColor="#FFEE58"
                        inactiveDotColor="#90A4AE"
                        autoplay
                        circleLoop
                        resizeMethod={'resize'}
                        resizeMode={'cover'}
                        autoplayInterval = {5000}
                    />
                     <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Name: "}
                            </Text>
                            <Text fontSize="md" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {name_place}
                            </Text>
                            
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Coordinate: "}
                            </Text>
                            <Link _text={{
                                color: "indigo.500",
                                fontWeight: "medium",
                                fontSize: "md"
                            }} maxW="280" w="92%" onPress={()=>handelMap(id_place)}>
                                {latLng_place}
                            </Link>
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Distance: "}
                            </Text>
                            <Text fontSize="sm" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" >
                                {dis.toFixed(2) + " (km)"}
                            </Text>   
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Type: "}
                            </Text>
                            <Text fontSize="sm" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" >
                                {name_placeType}
                            </Text>
                            
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Tel: "}
                            </Text>
                            <Text fontSize="sm" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" >
                                {tel_place == '' ? "-" : tel_place}
                            </Text>
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Address: "}
                            </Text>
                            <Text fontSize="sm" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" >
                                {address_place == '' ? "-" : address_place}
                            </Text>
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Detail: "}
                            </Text>
                            <Text fontSize="sm" maxW="280" w="90%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" >
                                {detail_place == '' ? "-" : detail_place}
                            </Text>
                    </HStack>
                    <HStack space={1} >
                            <Text fontSize="md" maxW="280" w="20%" _dark={{
                                color: "warmGray.50"
                            }} color="coolGray.800" bold>
                                {"Near Shop: "}
                            </Text>
                            <VStack space={1} maxW="280" w="90%" >
                                    {listplace == null ? 
                                    <Text fontSize="md" _dark={{
                                        color: "warmGray.50"
                                    }} color="coolGray.800" bold> 
                                        {"-"}
                                     </Text>
                                    : listplace.map(item => 
                                        <Link key={item.id_place} _text={{
                                        color: "indigo.500",
                                        fontWeight: "medium",
                                        fontSize: "md"
                                        }} onPress={()=>handelMap(item.id_place)}>
                                            {item.name_place}
                                        </Link>
                                    )}
                            </VStack>  
                    </HStack>
                    <Divider />
                    <Text bold fontSize="xl" maxW="300" w="85%" >{"Weather forecast for today"}</Text>
                    <Stack mb="1" mt="1" direction="row"  space={3} >
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[0].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[0].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[0].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[0].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[0].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[0]}</Text>
                    </Stack>
                    </Box>
                    </Stack>                
                    <Divider />
                    <Stack mb="1" mt="1" direction="row"  space={3}>
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[1].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[1].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().add(1,'hours').format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[1].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[1].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[1].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[1]}</Text>
                    </Stack>
                    </Box>
                    </Stack>
                    <Divider />

                    <Stack mb="1" mt="1" direction="row"  space={3}>
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[2].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[2].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().add(2,'hours').format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[2].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[2].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[2].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[2]}</Text>
                    </Stack>
                    </Box>
                    </Stack>
                    <Divider />

                    <Stack mb="1" mt="1" direction="row"  space={3}>
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[3].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[3].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().add(3,'hours').format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[3].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[3].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[3].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[3]}</Text>
                    </Stack>
                    </Box>
                    </Stack>
                    <Divider />

                    <Stack mb="1" mt="1" direction="row"  space={3}>
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[4].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[4].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().add(4,'hours').format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[4].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[4].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[4].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[4]}</Text>
                    </Stack>
                    </Box>
                    </Stack>
                    <Divider />

                    <Stack mb="1" mt="1" direction="row"  space={3}>
                    <Center size="lg" bg="lightBlue.400" rounded="2xl" _text={{
                    color: "warmGray.50",
                    fontWeight: "medium"
                    }} shadow={"3"}>
                        <Icon as={MaterialCommunityIcons} size="5xl" name={getimageicon(weathers == null ? "0" : Number(weathers[5].data.cond))} color="coolGray.800" _dark={{
                            color: "warmGray.50"
                        }} />
                        <Text fontSize="xs" maxW="300" >{getnameweather(weathers == null ? "0" : Number(weathers[5].data.cond))}</Text>
                    </Center>
                    <Box>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="20%" >Time</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Temperature</Text>
                        <Text fontSize="sm" maxW="300" w="30%" >Humidity</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="20%" >{moment().add(5,'hours').format('HH') + ":00"}</Text>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg"  >{weathers == null ? "-" : weathers[5].data.tc.toFixed(2) }</Text>
                            <Text fontSize="sm" mt="1"> (°C)</Text>
                        </Stack>
                        <Stack direction="row" w="30%" maxW="300" >
                            <Text bold fontSize="lg" >{weathers == null ? "-" : weathers[5].data.rh.toFixed(2)}</Text>
                            <Text fontSize="sm" mt="1"> (%)</Text>
                        </Stack>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text fontSize="sm" maxW="300" w="28%" >Heat index</Text>
                        <Text fontSize="sm" maxW="300" w="45%" >Heat index zones</Text>
                    </Stack>
                    <Stack direction="row" space={1}>
                        <Text bold fontSize="lg" maxW="300" w="28%" >{pheatindex == null ? "-" : pheatindex[5].toFixed(2)}</Text>
                        <Text bold fontSize="lg" maxW="300" w="45%" >{pheatindexzone == null ? "-" : pheatindexzone[5]}</Text>
                    </Stack>
                    </Box>
                    </Stack>
                    <Divider />

           
                </VStack>
            </ScrollView>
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
        </NativeBaseProvider>
    )
};

export default PlaceDetail;
