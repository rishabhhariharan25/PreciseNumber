createLineDiv({
  themeColor: 'hsl(16, 100%, 66%)',
  mediaTitle: 'An Illustration of Part of the Book',
  imgSrc: 'assets/TheReges.jpg',
  imgAlt: 'Cover of The Rēgēs',
  imgH: 500,
  textTitle: 'About the Book',
  richText: `
    This book chronicles three separate pathways:
    <ol>
        <li>The path of the Rēgēs, rulers from another dimension, as they are forced out of the Elemental Dimension to the Nexus of Earth, </li>
        <li>The path of humans on Earth as they learn after foreign dimension after foreign dimension within their own planet, and </li>
        <li>The path of other aliens from foreign dimensions, as they all hopelessly come together on Earth, as destined by fate, </li>
    </ol>
    as well as how they all intertwine.
  `
}, "layout1");
createLineDiv({
  themeColor: 'hsl(215, 100%, 34%)',
  mediaTitle: 'The Cabinet of a Alien Species',
  imgSrc: 'assets/TheCabinet.png',
  imgAlt: 'An Image of a High-tech Cabinet',
  imgH: 250,
  textTitle: 'About Other Dimensions and Species',
  richText: `
    There are three primary types of aliens you will find in the first book:
    <ol>
      <li>The Rēgēs and other elemental animals; these species, all under the domain of Elementota, have special 'merging powers' which give them control over their element, their control increasing with social standing.</li>
      <li>Aliens from </li>
    </ol>
  `
}, "layout2");
createLineDiv({
  themeColor: 'hsl(58, 100%, 50%)',
  mediaTitle: 'The UN Conference Approving Help to the Rēgēs',
  imgSrc: 'assets/TheConference.png'
})

function createLineDiv(data, id) {
  const template = document.getElementById('line-divs-template');
  const clone = template.content.cloneNode(true);
  const darkerColor = data.themeColor.replace(/(\d+)%\)/, (match, lightness) => {
    return (Math.max(parseInt(lightness) - 20, 0)) + '%)';
  });
  
  // 1. Populate the Media Block
  const mediaBlock = clone.querySelector('.media-block');
  mediaBlock.querySelector('h2').textContent = data.mediaTitle;
  
  const img = mediaBlock.querySelector('img');
  img.src = data.imgSrc;
  img.alt = data.imgAlt;
  img.style.setProperty('--border-color', data.themeColor);
  img.style.height = `${data.imgH}px`;
  // 2. Populate the Text Block
  const textBlock = clone.querySelector('.text-block');
  textBlock.style.backgroundColor = data.themeColor;
  textBlock.style.setProperty('--border-color', darkerColor);
  textBlock.querySelector('h2').textContent = data.textTitle;
  textBlock.querySelector('.rich-text-content').innerHTML = data.richText;

  const horizRule = clone.querySelector('.start-hr')
  horizRule.style.borderColor=data.themeColor;

  const match = data.themeColor.match(/hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/);
  
  if (match) {
    const hue = Number(match[1]);
    const sat = Number(match[2]);
    const light = Number(match[3]);
    
    if (isPerceptuallyDark(hue, sat, light)) {
      textBlock.style.color = 'white';
      // Optional: Updates the heading text color in the media block if needed
      mediaBlock.querySelector('h2').style.color = 'white'; 
    }
  }   
  
  // Append to page (CSS handles the layout direction automatically)
  document.getElementById(id).appendChild(clone);
}

function isPerceptuallyDark(h, s, l) {
  // Convert S and L from percentages to decimals
  const sDec = s / 100;
  const lDec = l / 100;

  // HSL to RGB conversion helper
  const k = n => (n + h / 30) % 12;
  const a = sDec * Math.min(lDec, 1 - lDec);
  const f = n => lDec - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  
  const r = 255 * f(0);
  const g = 255 * f(8);
  const b = 255 * f(4);

  // Perceptual brightness formula (0 to 255)
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  // Returns true if the brightness falls below the threshold (50 out of 255)
  return luma < 128; 
}