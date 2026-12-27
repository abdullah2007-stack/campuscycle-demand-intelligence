# CampusCycle: Project Report
Name: [ Muhammad Abdullah ]   Roll number: [ BSDSF25A031 ]

1. Problem and objective: [3-4 sentences]
2. Dataset: source, size, columns, licence/competition terms: [ ]
3. Cleaning decisions: [copy the cleaning report and explain each rule]
4. EDA findings: 
4.1 Hourly rentals are right-skewed. Many hours have very few rentals, while only a few hours go above 600. The low hours are probably at night. Operators should plan bikes and staff mainly around the busy hours, not the overall average.
4.2 Working days have two sharp peaks, around 8 am and 5 pm, probably from people travelling to and from work or study. Weekends and holidays have one broad peak from about noon to 4 pm, likely from leisure trips. Demand is lowest around 4 am. Operators should have enough bikes ready before both rush hours and can move or repair bikes at night.
4.3 Rentals were higher in every month of 2012 than in the same month of 2011. Both years are lowest in January and much higher in the warmer months. 2011 peaks in July, while 2012 peaks in September. The growth may be due to the service becoming more popular. Operators should plan for more bikes in summer and early autumn and do major maintenance in winter.
4.4 Fall has the highest median demand, followed by Summer and Winter. Spring is clearly the lowest. In this dataset the "Spring" label covers January to March, so the cold weather is a likely reason. All seasons have high outliers, which are real busy hours, so they were kept. Operators can schedule maintenance in the Spring season and keep the most bikes available in Summer and Fall.
4.5 Average demand is highest in clear weather, lower in mist or cloud and much lower in light rain or snow. The Heavy rain/snow bar is not reliable because it comes from only 1 hour of data. Bad weather probably discourages riding, so operators can expect lower demand when rain or snow is forecast.
4.6 Rentals generally increase as temperature rises, probably because warm weather is more comfortable for cycling. The points are very spread out, so temperature alone cannot predict demand; hour and day type matter too. Above about 35°C the highest rental counts fall, although the straight line keeps rising. Operators can expect more demand on warm days, but less in extreme heat.
4.7 Demand falls steadily as humidity rises above about 30, from around 300 rentals per hour to about 80 in the most humid band. This may be because humid hours are uncomfortable or rainy. Wind speed shows no clear pattern: demand rises up to about 20 and then goes up and down. Humidity is therefore a more useful signal than wind speed for operators.
4.8 From Monday to Friday, demand is highest at 8 am and 5–6 pm, and the evening peak is darkest. On Saturday and Sunday, demand is instead spread across late morning to late afternoon, mainly 12–4 pm. Very few bikes are rented between 1 am and 5 am. Operators can schedule bike redistribution before the weekday rush and do repairs at night.
4.9 Temperature has a moderate positive correlation with total rentals (0.39), humidity has a negative one (-0.33) and wind speed has almost none (0.10). temp and atemp are nearly identical (0.98), so only temp is used in the model. registered (0.97) and casual (0.69) correlate strongly with count because they add up to it. They are excluded from the model to avoid data leakage.
4.10 Registered users have two sharp peaks, around 8 am (about 340 rentals) and 5 pm (about 390), which suggests commuting. Casual users are far fewer and have one broad rise from late morning to late afternoon, which suggests leisure trips. Operators should serve regular riders at rush hours and target casual riders around midday.
5. Model: features, chronological split, baseline, metrics table, errors by hour: [ ]
6. RAG: documents (with URLs), chunking, embeddings, FAISS, analytics tool, 3 tested questions: [ ]
7. Application and deployment: architecture, links, screenshots: [ ]
8. Limitations and future work: [ ]
