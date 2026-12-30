# CampusCycle: Project Report

Name: Muhammad Abdullah   Roll number: BSDSF25A031

## 1. Problem and objective
Bike-sharing operators need to know when demand will be high so they can plan bikes and staff.
This project studies how hour, season, weather and holidays relate to rentals. The objective is
a deployed web dashboard that explores the data, predicts hourly rentals and answers domain
questions with cited sources.

## 2. Dataset
- Source: Kaggle Bike Sharing Demand, https://www.kaggle.com/c/bike-sharing-demand
- Data: Capital Bikeshare, Washington, D.C., 2011-2012 (first 19 days of each month)
- Size: 10,886 hourly rows in train.csv
- Columns: datetime, season, holiday, workingday, weather, temp, atemp, humidity, windspeed,
  casual, registered, count
- Terms: used under the Kaggle competition rules. The data file is not committed to GitHub.

## 3. Cleaning decisions
- Invalid dates, duplicate timestamps and impossible values are checked. No rows were removed.
- Humidity of exactly 0 is physically implausible. 22 such values were replaced with that
  day's median humidity.
- 300 high-demand outliers were kept, because very busy hours are real demand, not errors.
- Year, month, hour and weekday were created from datetime.

## 4. EDA findings
-4.1 Hourly rentals are right-skewed. Many hours have very few rentals, while only a few hours go above 600. The low hours are probably at night. Operators should plan bikes and staff mainly around the busy hours, not the overall average.
-4.2 Working days have two sharp peaks, around 8 am and 5 pm, probably from people travelling to and from work or study. Weekends and holidays have one broad peak from about noon to 4 pm, likely from leisure trips. Demand is lowest around 4 am. Operators should have enough bikes ready before both rush hours and can move or repair bikes at night.
-4.3 Rentals were higher in every month of 2012 than in the same month of 2011. Both years are lowest in January and much higher in the warmer months. 2011 peaks in July, while 2012 peaks in September. The growth may be due to the service becoming more popular. Operators should plan for more bikes in summer and early autumn and do major maintenance in winter.
-4.4 Fall has the highest median demand, followed by Summer and Winter. Spring is clearly the lowest. In this dataset the "Spring" label covers January to March, so the cold weather is a likely reason. All seasons have high outliers, which are real busy hours, so they were kept. Operators can schedule maintenance in the Spring season and keep the most bikes available in Summer and Fall.
-4.5 Average demand is highest in clear weather, lower in mist or cloud and much lower in light rain or snow. The Heavy rain/snow bar is not reliable because it comes from only 1 hour of data. Bad weather probably discourages riding, so operators can expect lower demand when rain or snow is forecast.
-4.6 Rentals generally increase as temperature rises, probably because warm weather is more comfortable for cycling. The points are very spread out, so temperature alone cannot predict demand; hour and day type matter too. Above about 35°C the highest rental counts fall, although the straight line keeps rising. Operators can expect more demand on warm days, but less in extreme heat.
-4.7 Demand falls steadily as humidity rises above about 30, from around 300 rentals per hour to about 80 in the most humid band. This may be because humid hours are uncomfortable or rainy. Wind speed shows no clear pattern: demand rises up to about 20 and then goes up and down. Humidity is therefore a more useful signal than wind speed for operators.
-4.8 From Monday to Friday, demand is highest at 8 am and 5–6 pm, and the evening peak is darkest. On Saturday and Sunday, demand is instead spread across late morning to late afternoon, mainly 12–4 pm. Very few bikes are rented between 1 am and 5 am. Operators can schedule bike redistribution before the weekday rush and do repairs at night.
-4.9 Temperature has a moderate positive correlation with total rentals (0.39), humidity has a negative one (-0.33) and wind speed has almost none (0.10). temp and atemp are nearly identical (0.98), so only temp is used in the model. registered (0.97) and casual (0.69) correlate strongly with count because they add up to it. They are excluded from the model to avoid data leakage.
-4.10 Registered users have two sharp peaks, around 8 am (about 340 rentals) and 5 pm (about 390), which suggests commuting. Casual users are far fewer and have one broad rise from late morning to late afternoon, which suggests leisure trips. Operators should serve regular riders at rush hours and target casual riders around midday.

## 5. Model
- Model: Linear Regression (Scikit-learn)
- Features: hour combined with working day, month, weekday, year, weather, holiday,
  temperature, humidity, wind speed
- casual and registered are excluded because they add up to the target (data leakage)
- Split: chronological 80/20 (8,708 training rows, 2,178 test rows)
- Baseline: always predicts the training average

| Model | MAE | RMSE | R2 |
|---|---|---|---|
| Baseline | 176.6 | 233.9 | -0.156 |
| Linear (simple) | 98.1 | 131.0 | 0.638 |
| Linear (hour x day type) | 73.1 | 97.6 | 0.799 |

Errors by hour: the largest average errors are at 17:00, 18:00 and 8:00 (about 140 to 160 rentals), and the smallest are at 10:00, 6:00 and 9:00 (about 40 to 50). The model is weakest at rush hours, when demand is highest and changes the most.

## 6. RAG assistant
- Documents: data_dictionary.md (from https://www.kaggle.com/c/bike-sharing-demand/data),
  methodology.md (written for this project), and a research paper
  (https://arxiv.org/abs/2006.07563). Up to 15 pages of each PDF are read.
- Chunking: LangChain recursive splitter, 900 characters with 150 overlap
- Embeddings: Gemini gemini-embedding-001
- Retrieval: FAISS, top 4 chunks
- Language model: Gemini gemini-3.5-flash-lite, told to answer only from the evidence
- Analytics tool: number questions about rentals are calculated with Pandas, not guessed

Tested questions:
1. What affects bike demand? 
- Answered weather, neighbourhood and station network factors, citing the research paper and methodology notes.

## 7. Application and deployment
- Architecture: React static site -> FastAPI web service -> Pandas, Linear Regression, RAG
- Backend: FastAPI in a Docker container on Render
- Frontend: React and Recharts, deployed as a Render static site
- Live dashboard: https://campuscycle-api1.onrender.com
- API docs: https://campuscycle-api-vyzk.onrender.com/docs
- GitHub: https://github.com/abdullah2007-stack/campuscycle-demand-intelligence

![Overview](../screenshots/overview.png)
![Data table](../screenshots/table.png)
![Prediction](../screenshots/prediction.png)
![AI assistant](../screenshots/assistant.png)

## 8. Limitations and future work
Limitations: one city and only 2011-2012; no station, bike availability or event data; heavy
rain has very few records; a linear model cannot fully capture nonlinear effects; the free
backend sleeps when idle.

Future work: try tree-based models such as Random Forest, add station and event data, and
add more documents to the assistant.
