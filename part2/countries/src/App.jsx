import { useState, useEffect } from 'react'
import axios from 'axios'

const weatherIcon = code => {
  if (code === 0) return '☀️'
  if (code <= 2) return '🌤️'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code >= 95) return '⛈️'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '🌨️'
  return '🌧️'
}

const CountryDetail = ({ country }) => {
  const [weather, setWeather] = useState(null)

  const languages = country.languages
    ? Object.values(country.languages)
    : []

  const capital = country.capital ? country.capital[0] : null
  const [lat, lon] = country.capitalInfo?.latlng ?? []

  useEffect(() => {
    if (!capital || lat == null || lon == null) {
      setWeather(false)
      return
    }
    const controller = new AbortController()
    setWeather(null)
    axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,wind_speed_10m,weather_code',
        wind_speed_unit: 'ms',
      },
      signal: controller.signal,
      timeout: 12000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setWeather(data.current || false)
    }).catch(() => {
      if (!controller.signal.aborted) setWeather(false)
    })
    return () => controller.abort()
  }, [capital, lat, lon])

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

      {capital && (
        <section>
          <h3>Weather in {capital}</h3>
          {weather ? (
            <>
              <p>{weatherIcon(weather.weather_code)} temperature {weather.temperature_2m} °C</p>
              <p>wind {weather.wind_speed_10m} m/s</p>
            </>
          ) : <p>{weather === null ? 'Loading weather…' : 'Weather unavailable'}</p>}
          <a href="https://open-meteo.com/">Weather data by Open-Meteo</a>
        </section>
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
        <CountryDetail key={countryToShow.cca3} country={countryToShow} />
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
