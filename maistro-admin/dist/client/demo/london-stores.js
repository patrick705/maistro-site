const londonStores = [
  ['Soho',51.5137,-0.1365], ['Covent Garden',51.5117,-0.1234],
  ['Camden Town',51.5392,-0.1426], ['Islington',51.5372,-0.1032],
  ['Shoreditch',51.5245,-0.0779], ['London Bridge',51.5054,-0.0896],
  ['Brixton',51.4613,-0.1156], ['Notting Hill',51.5114,-0.2055],
  ['Canary Wharf',51.5051,-0.0195], ['Hammersmith',51.4924,-0.2236]
].map(([name,lat,lon])=>({name,id:name.toLowerCase().replaceAll(' ','-'),lat,lon}));
