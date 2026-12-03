import altair as alt
import pandas as pd

# Load the Iris dataset
csv_data = pd.read_csv('../penglings.csv',
                       usecols=['species', 'flipper_length_mm', 'body_mass_g']).dropna()
print(csv_data)

chart = alt.Chart(csv_data).mark_point().encode(
    x=alt.X('flipper_length_mm',
            axis=alt.Axis(title='Flipper length (mm)'),
            scale=alt.Scale(domain=[170,240])),
    y=alt.Y('body_mass_g',
            axis=alt.Axis(title='Body mass (g)'),
            scale=alt.Scale(domain=[2500,6500])),
    color='species',
    tooltip=['species', 'flipper_length_mm', 'body_mass_g'],
).properties(
    title='Body Mass and Flipper Length'
)

# Create a selection object
selection = alt.selection_point(fields=['species'], bind='legend')  # Multi-select based on species
chart.save('chart.html')
