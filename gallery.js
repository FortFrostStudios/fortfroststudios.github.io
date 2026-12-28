const viewer=document.querySelector('dialog')
if(viewer.showModal){
 document.querySelectorAll('.screen').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  const image=viewer.querySelector('img')
  image.src=link.href
  image.alt=link.querySelector('img').alt
  viewer.showModal()
 }))
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
}

