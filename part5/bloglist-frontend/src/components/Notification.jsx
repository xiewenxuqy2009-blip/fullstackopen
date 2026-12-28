import { NotificationBanner } from './StyledUI'

const Notification = ({ notification }) => {
  if (!notification || !notification.message) {
    return null
  }

  const isError = notification.type === 'error'

  return (
    <NotificationBanner
      className={`notification ${notification.type}`}
      $isError={isError}
      role={isError ? 'alert' : 'status'}
    >
      {notification.message}
    </NotificationBanner>
  )
}

export default Notification
