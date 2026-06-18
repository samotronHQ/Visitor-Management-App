import { MdDownload, MdPrint, MdQrCode, MdPerson, MdRoom, MdSchedule, MdCheckCircle, MdEmail, MdPhone, MdClose } from 'react-icons/md'
import { formatFullDate, formatFullTime } from '../../utils/helpers'

const QRGatePassCard = ({ visitData, onDownload, onPrint, onClose }) => {
  if (!visitData) return null

  const visitorName = visitData.visitor?.full_name || visitData.visitor_name || 'Visitor'
  const hostName = visitData.host?.full_name || visitData.host_name || 'Host'
  const purposeOfVisit = visitData.purpose_of_visit || visitData.purpose || 'Not stated'
  const visitDate = visitData.visit_date
  
  const visitTimeRaw = visitData.visit_time || visitData.check_in_time || visitData.created_at || 'N/A'
  const visitTime = visitTimeRaw !== 'N/A' && (visitTimeRaw.includes('T') || visitTimeRaw.includes('-')) ? formatFullTime(visitTimeRaw) : visitTimeRaw

  const visitorEmail = visitData.visitor?.email || visitData.visitor_email || 'No email provided'
  const visitorPhone = visitData.visitor?.phone || visitData.visitor_phone || 'No phone provided'

  // Robust QR generation fallback using public API if URL is missing or broken
  const qrUrl = visitData.qr_code_url || `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=VMS-PASS-${visitData.id}`

  return (
    <div className="w-full max-w-sm mx-auto bg-navy-deep border-2 border-primary/30 rounded-[2rem] shadow-2xl overflow-hidden relative group qr-pass-to-print">
      {/* Decorative Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-[60px] group-hover:bg-primary/20 transition-all duration-700"></div>
      
      {/* Header */}
      <div className="bg-primary/10 p-6 pr-20 border-b border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary text-navy flex items-center justify-center text-xl shadow-lg shadow-primary/20">
            <MdQrCode />
          </div>
          <span className="font-headline font-extrabold text-white tracking-widest text-sm uppercase">
            VMS GATE PASS
          </span>
        </div>
        <div className="px-2 py-1 bg-green-500/20 text-green-500 text-[9px] font-bold uppercase tracking-widest rounded-full border border-green-500/30 flex items-center gap-1">
          <MdCheckCircle className="text-xs" /> VERIFIED
        </div>
      </div>

      {/* Close Button if provided */}
      {onClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-1.5 bg-white/10 hover:bg-red-500 text-white rounded-lg transition-all shadow-xl backdrop-blur-md border border-white/10 print:hidden"
        >
          <MdClose className="text-xl" />
        </button>
      )}

      <div className="p-8 flex flex-col items-center">
        {/* QR Code */}
        <div className="relative p-3 bg-white rounded-2xl mb-6 shadow-2xl ring-4 ring-primary/20 transition-transform group-hover:scale-105">
          <img src={qrUrl} alt="QR Gate Pass" className="w-32 h-32 object-contain" />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-white font-headline tracking-tight mb-1 uppercase">
            {visitorName}
          </h2>
          <p className="text-[10px] font-mono font-bold text-primary tracking-widest uppercase opacity-75">
            STATUS: {visitData.status ? visitData.status.replace('_', ' ') : (visitData.check_in ? 'CHECKED IN' : 'APPROVED')}
          </p>
        </div>

        <div className="w-full space-y-4 mb-8">
          <div className="flex flex-col gap-2 bg-white/5 p-3 rounded-xl border border-white/5">
             <p className="text-[9px] uppercase font-bold text-slate-500 tracking-widest px-1">Visitor Info</p>
             <div className="flex items-center gap-3 px-1 text-white opacity-80">
                <MdEmail className="text-sm shrink-0 text-primary" />
                <span className="text-xs truncate">{visitorEmail}</span>
             </div>
             <div className="flex items-center gap-3 px-1 text-white opacity-80">
                <MdPhone className="text-sm shrink-0 text-primary" />
                <span className="text-xs truncate">{visitorPhone}</span>
             </div>
          </div>
          
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
            <MdPerson className="text-xl text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Visiting Host</p>
              <p className="text-xs font-bold text-white truncate uppercase">{hostName}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
            <MdRoom className="text-xl text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Purpose</p>
              <p className="text-xs font-bold text-white truncate uppercase">{purposeOfVisit}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
            <MdSchedule className="text-xl text-primary shrink-0" />
            <div className="min-w-0 flex-1 flex justify-between items-center pr-2">
              <div>
                <p className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Entry Date/Time</p>
                <div className="flex gap-2">
                  <p className="text-xs font-bold text-white">{formatFullDate(visitDate)}</p>
                  <p className="text-xs font-bold text-primary">@ {visitTime}</p>
                </div>
              </div>
              <MdCheckCircle className="text-green-500 text-lg" />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex w-full gap-3 print:hidden">
          <button
            onClick={() => window.open(qrUrl, '_blank')}
            className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-white/10"
          >
            <MdDownload className="text-lg" /> Save
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 py-3 bg-primary hover:bg-yellow-500 text-navy-deep rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95"
          >
            <MdPrint className="text-lg" /> Print
          </button>
        </div>
      </div>
      
      {/* Security Footer Decorative */}
      <div className="bg-primary/5 py-3 px-8 border-t border-white/5 flex items-center justify-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
        <p className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em] animate-pulse">
          Secure VMS Biometric System Encryption
        </p>
      </div>
    </div>
  )
}

export default QRGatePassCard
