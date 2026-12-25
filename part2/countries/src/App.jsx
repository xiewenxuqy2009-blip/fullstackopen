import { useState, useEffect } from 'react'
import axios from 'axios'

const apiKey = import.meta.env.VITE_WEATHER_API_KEY

const CountryDetail = ({ country }) => {
  const [weather, setWeather] = useState(null)

  const languages = country.languages
    ? Object.values(country.languages)
    : []

  const capital = country.capital ? country.capital[0] : null
  const coords =
    country.capitalInfo && country.capitalInfo.latlng
      ? country.capitalInfo.latlng
      : country.latlng

  useEffect(() => {
    if (!apiKey || !coords || coords.length < 2) {
      setWeather(null)
      return
    }

    const [lat, lon] = coords
    axios
      .get('https://api.openweathermap.org/data/2.5/weather', {
        params: {
          lat,
          lon,
          units: 'metric',
          appid: apiKey,
        },
      })
      .then((response) => {
        setWeather(response.data)
      })
      .catch(() => {
        setWeather(null)
      })
  }, [country, coords])

  return (
    <div>
      <h2>{country.name.common}</h2>
      <p>capital {country.capital ? country.capital.join(', ') : 'N/A'}</p>
      <p>area {country.area}</p>

      <h3>languages:</h3>
      <ul>
        {languages.map((lang) => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="160"
      />

      {capital && weather && (
        <div>
          <h3>Weather in {capital}</h3>
          <p>temperature {weather.main.temp} Celsius</p>
          {weather.weather && weather.weather[0] && (
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />
          )}
          <p>wind {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data)
      })
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelectedCountry(null)
  }

  const trimmedQuery = query.trim().toLowerCase()
  const matchedCountries =
    trimmedQuery === ''
      ? []
      : countries.filter((country) =>
          country.name.common.toLowerCase().includes(trimmedQuery)
        )

  const countryToShow =
    selectedCountry ||
    (matchedCountries.length === 1 ? matchedCountries[0] : null)

  return (
    <div>
      <div>
        find countries{' '}
        <input value={query} onChange={handleQueryChange} />
      </div>

      {countryToShow ? (
        <CountryDetail country={countryToShow} />
      ) : trimmedQuery === '' ? null : matchedCountries.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : matchedCountries.length > 1 ? (
        <div>
          {matchedCountries.map((country) => (
            <p key={country.cca3 || country.name.common}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>
                show
              </button>
            </p>
          ))}
        </div>
      ) : (
        <p>No matches</p>
      )}
    </div>
  )
}

export default App
