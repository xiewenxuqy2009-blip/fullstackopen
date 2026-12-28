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

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const created = await createBlog({
      title,
      author,
      url,
    })

    if (created !== false) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <FormCard>
      <SectionTitle>create new</SectionTitle>
      <Form onSubmit={handleSubmit}>
        <FieldGroup>
          <FieldLabel>
            title:
            <TextInput
              type="text"
              value={title}
              name="Title"
              onChange={({ target }) => setTitle(target.value)}
            />
          </FieldLabel>
        </FieldGroup>
        <FieldGroup>
          <FieldLabel>
            author:
            <TextInput
              type="text"
              value={author}
              name="Author"
              onChange={({ target }) => setAuthor(target.value)}
            />
          </FieldLabel>
        </FieldGroup>
        <FieldGroup>
          <FieldLabel>
            url:
            <TextInput
              type="text"
              value={url}
              name="Url"
              onChange={({ target }) => setUrl(target.value)}
            />
          </FieldLabel>
        </FieldGroup>
        <PrimaryButton type="submit">create</PrimaryButton>
      </Form>
    </FormCard>
  )
}

export default BlogForm
