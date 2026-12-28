# Methodology and limitations (project documentation)
## Cleaning
Rows with invalid dates, duplicate timestamps, negative counts or impossible humidity are removed.
Humidity of exactly zero is treated as a sensor error and replaced by that day's median.
High-demand outliers are kept because busy hours are real demand.
## Model
Linear Regression predicts hourly rentals. Inputs are time features, holiday, weather category,
temperature, humidity and wind speed. Hour is combined with working day because commuting peaks
appear on working days. casual and registered are excluded because they add up to the target.
The first 80 percent of records (by time) train the model and the last 20 percent test it.
## Limitations
The data is from one city in 2011-2012. It has no station locations, bike availability or events.
A linear model cannot fully capture nonlinear effects such as demand falling in very hot weather.
Predictions are estimates, not operational forecasts.
