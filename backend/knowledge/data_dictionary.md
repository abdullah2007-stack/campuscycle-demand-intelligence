# Data dictionary: Kaggle Bike Sharing Demand (project documentation)
Source: https://www.kaggle.com/c/bike-sharing-demand/data
Hourly rental records from the Capital Bikeshare system in Washington, D.C., 2011-2012.
The Kaggle training file contains the first 19 days of each month.
- datetime: date and hour of the record.
- season: 1 spring, 2 summer, 3 fall, 4 winter, as labelled by the competition.
- holiday: 1 if the day is a holiday.
- workingday: 1 if the day is neither a weekend nor a holiday.
- weather: 1 clear or partly cloudy; 2 mist or cloudy; 3 light rain or light snow; 4 heavy rain, ice or fog.
- temp: temperature in Celsius. atemp: "feels like" temperature in Celsius.
- humidity: relative humidity. windspeed: wind speed.
- casual: rentals by non-registered users. registered: rentals by registered users.
- count: total rentals in that hour (casual + registered). This is the prediction target.
