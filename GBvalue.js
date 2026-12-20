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
      return 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6IjBiYjdjZjQ2MGEyZTc3YzRlNGFlODQzYzUxZDIxNjRmZjEzYzhjZWQzZDUyY2Q0MTZlNTZlZGI1M2MzMDlkOGI2MjBlNmIzODU4MGNkMWE1In0.eyJhdWQiOiIyIiwianRpIjoiMGJiN2NmNDYwYTJlNzdjNGU0YWU4NDNjNTFkMjE2NGZmMTNjOGNlZDNkNTJjZDQxNmU1NmVkYjUzYzMwOWQ4YjYyMGU2YjM4NTgwY2QxYTUiLCJpYXQiOjE2ODExMjAzMDEsIm5iZiI6MTY4MTEyMDMwMSwiZXhwIjoxNzEyNzQyNzAxLCJzdWIiOiIyNTI2Iiwic2NvcGVzIjpbXX0.W0BCLsq-pl-i3QGX3pb6qB9Nzd4hmgNg3v4ttkHdaCt38efl-0NTvO6iWNUTkZ3mRAr9o1roj8zubOl1qonNhnyUxdWbium_wyjD62zWzoPU50R2ndx99D93VhXtv7SfgmpdMiqjY73dpTko4r3vZIv8vxB7b_kyQtgr8gtJen4xSfyoCP0WvJTarZHlR5ahtSnHdT9DzQU23zM4AjCwgoGv0ZRqGmfyaYFy98W9J6TlrFloT40t_ZwtinwAYsylB0vUJq4BNwoV-mBxx6XLOpJ_jPlinzpK7hNqpqwFm5dFquOJhAbIqc8xX_eP9Q54JrHpEZgYtR9YzLnfGbsbpgaEMj6O-x1OvuRPzPm14dlhxSic6SQfB0fL12kiEc3A6gu-IFsXKKaxaDpQm2DSlrV2TnoeFjZ0Lf8Y4X2qX7JtRlpbpszi4tO4RMmXMmqqmYRMzo70fGvE_VsOHU48D8_k64jTKKZ0_3Gf3A0jV-YZFpwIhhwKwb2g_eyobFeek_otzAAgMWzHfQERzMcD9dFHo4U6QC70W8J9xFLr_fD4v75YldOHSe97Rz1EU92T9TkZ24HPTtJCdzAOHq3ZByXJe3-Qa72SS6ocI-Rnn4oK1KXqpSay-iLHN85XqEPRGWu-i5oqM9Woksuw-paqBOBxspyO1xFHKsuzbM9hcV4';
    },
    diagnosisTime() {
      return 1;
    },
};
if(global){
  global.Store = module.Store;
}
  