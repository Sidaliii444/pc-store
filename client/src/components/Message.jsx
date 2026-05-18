const Message = ({ type = 'error', children }) => {
  const styles = {
    error: 'bg-red-50 text-red-700 border-red-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div className={`p-4 rounded-lg border ${styles[type] || styles.error} my-4`}>
      {children}
    </div>
  );
};

export default Message;
