export const validateCustomer = ({ name, table }) => {
  const errors = {}
  const trimmed = (name ?? '').trim()

  if (trimmed.length < 2) errors.name = 'Enter your name (at least 2 characters).'
  else if (trimmed.length > 40) errors.name = 'Name must be 40 characters or fewer.'

  const tableNumber = Number(table)
  if (table === '' || table == null) errors.table = 'Select an available table.'
  else if (!Number.isInteger(tableNumber) || tableNumber < 1) {
    errors.table = 'Select a valid available table.'
  }

  return errors
}
