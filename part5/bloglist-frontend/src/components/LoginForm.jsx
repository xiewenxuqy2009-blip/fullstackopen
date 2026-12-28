import { useState } from 'react'
import {
  FormCard,
  SectionTitle,
  Form,
  FieldGroup,
  FieldLabel,
  TextInput,
  PrimaryButton,
} from './StyledUI'

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const succeeded = await onLogin({
      username,
      password,
    })

    if (succeeded) {
      setUsername('')
      setPassword('')
    }
  }

  return (
    <FormCard>
      <SectionTitle>Log in to application</SectionTitle>
      <Form onSubmit={handleSubmit}>
        <FieldGroup>
          <FieldLabel>
            username
            <TextInput
              type="text"
              value={username}
              name="Username"
              onChange={({ target }) => setUsername(target.value)}
            />
          </FieldLabel>
        </FieldGroup>
        <FieldGroup>
          <FieldLabel>
            password
            <TextInput
              type="password"
              value={password}
              name="Password"
              onChange={({ target }) => setPassword(target.value)}
            />
          </FieldLabel>
        </FieldGroup>
        <PrimaryButton type="submit">login</PrimaryButton>
      </Form>
    </FormCard>
  )
}

export default LoginForm
