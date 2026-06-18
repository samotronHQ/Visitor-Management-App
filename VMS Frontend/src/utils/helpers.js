import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'

export const formatFullDate = (date) => {
  if (!date) return 'N/A'
  return format(new Date(date), 'MMM dd, yyyy')
}

export const formatFullTime = (date) => {
  if (!date) return 'N/A'
  try {
    // If it's just a time like "HH:mm:ss.SSSSSS", prepend a dummy date to parse it
    let d
    if (typeof date === 'string' && /^\d{2}:\d{2}:\d{2}/.test(date)) {
      d = new Date(`1970-01-01T${date.includes('.') ? date : date + '.000Z'}`)
      // If the above T format fails (depending on environment), try a simpler one
      if (isNaN(d.getTime())) {
         d = new Date(`1970/01/01 ${date}`)
      }
    } else {
      d = new Date(date)
    }
    
    if (isNaN(d.getTime())) return date // Fallback to raw string if parsing fails
    return format(d, 'hh:mm:ss a')
  } catch (e) { return date }
}

export const formatUTCTime = (date) => {
  if (!date) return 'N/A'
  try {
    const d = new Date(date)
    // Convert to ISO string and extract the UTC time part
    return d.toISOString().split('T')[1].substring(0, 8) + ' UTC'
  } catch (e) { return 'N/A' }
}

export const formatRelativeTime = (date) => {
  if (!date) return 'N/A'
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export const getGreeting = (name) => {
  const hour = new Date().getHours()
  let greeting = 'Good Evening'
  if (hour < 12) greeting = 'Good Morning'
  else if (hour < 18) greeting = 'Good Afternoon'
  
  return `${greeting}${name ? `, ${name}` : ''}!`
}

export const exportToCSV = (data, filename) => {
  if (!data || !data.length) return
  
  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(item => Object.values(item).map(v => `"${v}"`).join(','))
  const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows.join("\n")
  
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `${filename}_${new Date().getTime()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'approved': return 'bg-green-500/20 text-green-500 border-green-500/30'
    case 'rejected': return 'bg-red-500/20 text-red-500 border-red-500/30'
    case 'pending': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
    case 'blacklisted': return 'bg-orange-500/20 text-orange-500 border-orange-500/30'
    default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }
}
