import {
  BlogDetailCard,
  SectionTitle,
  BlogUrlLink,
  LikesRow,
  CreatorLine,
  ActionsRow,
  PrimaryButton,
  DangerButton,
} from './StyledUI'

const Blog = ({ blog, handleLike, handleDelete, currentUser }) => {
  if (!blog) {
    return <BlogDetailCard>Blog not found</BlogDetailCard>
  }

  const isOwner = Boolean(
    currentUser &&
    blog.user &&
    typeof blog.user === 'object' &&
    blog.user.username === currentUser.username
  )

  return (
    <BlogDetailCard className="blog-detail">
      <SectionTitle>
        {blog.title} {blog.author}
      </SectionTitle>
      <BlogUrlLink href={blog.url} target="_blank" rel="noopener noreferrer">
        {blog.url}
      </BlogUrlLink>
      <LikesRow>
        <span>likes {blog.likes}</span>
        {currentUser && (
          <PrimaryButton type="button" onClick={() => handleLike(blog)}>
            like
          </PrimaryButton>
        )}
      </LikesRow>
      <CreatorLine>added by {blog.user?.name || blog.user?.username}</CreatorLine>
      {isOwner && (
        <ActionsRow>
          <DangerButton type="button" onClick={() => handleDelete(blog)}>
            remove
          </DangerButton>
        </ActionsRow>
      )}
    </BlogDetailCard>
  )
}

export default Blog
