const Notification = ({ notification }) => {
  if (!notification || !notification.message) {
    return null
  }

  const isError = notification.type === 'error'

  const style = {
    color: isError ? 'red' : 'green',
    background: 'lightgrey',
    fontSize: 20,
    borderStyle: 'solid',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  }

  return (
    <div
      className={`notification ${notification.type}`}
      style={style}
      role={isError ? 'alert' : 'status'}
    >
      {notification.message}
    </div>
  )
}

export default Notification
