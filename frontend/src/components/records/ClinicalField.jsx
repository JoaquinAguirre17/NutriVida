function ClinicalField({ label, value }) {
  return <div><small>{label}</small><p>{value || 'Sin información registrada'}</p></div>
}

export default ClinicalField
