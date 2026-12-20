module.Store = {
    UrlAPI() {
      //'http://10.30.200.44/aiotour/'
      //'http://tour.mlolab.com/aitripapp/'
      return 'http://aitrip.ponglert.cs.ubru.ac.th/aitripapp/';
    },
    UrlAPIImage(){
      return 'http://aitrip.ponglert.cs.ubru.ac.th/';
    },
    GoogleAPI() {
      return 'AIzaSyAZ8BK8Cf2G4woPJCunRVgmcbEhWRHls7Q';
    },
    AsyncKey() {
      return 'Token_user';
    },
    WeatherAPI() {
      return 'https://data.tmd.go.th/nwpapi/v1/forecast/location/hourly/at?';
    },
    WeatherToken() {
      return 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6IjFhZDNmNDJhZGY4NWVjZTk2ZTg2ZTBlM2M1MzZlZTY3MGQ3ZjY2MzJmYjhlNjM0NDA0MzNhYWQzNTRmZjIzNTc0NDQ0NmRlMjFlMWI4ZTdmIn0.eyJhdWQiOiIyIiwianRpIjoiMWFkM2Y0MmFkZjg1ZWNlOTZlODZlMGUzYzUzNmVlNjcwZDdmNjYzMmZiOGU2MzQ0MDQzM2FhZDM1NGZmMjM1NzQ0NDQ2ZGUyMWUxYjhlN2YiLCJpYXQiOjE3OTc3OTQyMzIsIm5iZiI6MTc5Nzc5NDIzMiwiZXhwIjoxODI5MzMwMjMyLCJzdWIiOiIyNTI2Iiwic2NvcGVzIjpbXX0.ZfzFTv0iiqZIiFlOmFokGl2tguGUNKQNr_WSZBtFCORvs69llMysTCmOLzoRWV7IUKlQatkf3SRQOUtLqeRmdQ_nXxUluk9LbFsIlskw3odDA9HYh6XMtydlZQoZmMxKI9qFILYL3jJRSSOha0GGpkoMKlNwlm3D_dsslwfOvpplp8v7e0_SSSgHlvog6QE9UtyVvg4732YAvG2WLV-dJPpN9M-rdFJ13TD-ufV1rsuA5laXk3wGBayN1Zv6601SqywJ8CriOd_7dC_Q2R3oAgldc5t55DJ6G7lzRhcQNK75e5YNm-mJGX76Omftd3H3ryrB8yQtjZJ3mVJg5RFiXi5bUFV3abb1DqsBaXeeZTk9z16e0UMZyEp4mVxgFwu5m4NpEFgEDAp9-WKE4V0H7RfqEn_5z_D1n3DVgNvuTc2UfZO2rxKWa7kq1c52rhZik3qaNVUyR2XQLRbd-0OFYsf5cfoNF82ovyGfUgBjSFRV9YTuivLMZcZHVfLHciPOMkVRl_9vN1TTqyevmubqL3f_ccGjUbDbS07Qa0V4Ece7sBccbpFsvpDpPiUYaRdwN_DF6O_vTK18tTouUuABwbTQvfemkexEPcefZk9qWDHQq80xDUjZkE4AS5xlePXzoOMZM4UHX8G2d42lbOSY5AUAf-E5lXW0fcJ6T6hg5uc';
    },
    diagnosisTime() {
      return 1;
    },
};
if(global){
  global.Store = module.Store;
}
  