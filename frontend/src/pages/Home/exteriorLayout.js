import { boxAround } from '../../components/Stage/boxes'

// Where everything sits on the exterior photo, in the photo's own pixels.
// Desktop and mobile use different photos, so each has its own layout.

function buttonArt(name) {
  const dir = `/images/buttons/${name}`
  return {
    default: `${dir}/default.svg`,
    hover: `${dir}/hover.svg`,
    pressed: `${dir}/pressed.svg`,
  }
}

export const BUTTON_ART = {
  donateNow: buttonArt('donate-now'),
  contactUs: buttonArt('contact-us'),
  viewOurProgress: buttonArt('view-our-progress'),
}

// The natural size of each button's artwork.
const ART_SIZE = {
  donateNow: { width: 298, height: 96 },
  contactUs: { width: 298, height: 95 },
  viewOurProgress: { width: 318, height: 57 },
}

// The box for a button's artwork centered at (centerX, centerY), scaled up
// from its natural size.
function placeButton(name, centerX, centerY, scale) {
  const { width, height } = ART_SIZE[name]
  return boxAround(centerX, centerY, width * scale, height * scale)
}

export const EXTERIOR_LAYOUT = {
  desktop: {
    background: {
      src: '/images/backgrounds/exterior-desktop.webp',
      width: 3914,
      height: 1957,
    },
    // The title spans the photo's full width and is centered in it. Its font
    // size equals the box height.
    title: { x: 0, y: 60, width: 3914, height: 150 },
    buttons: {
      donateNow: placeButton('donateNow', 1379, 1516, 1.84),
      contactUs: placeButton('contactUs', 2508, 1519, 1.86),
      viewOurProgress: placeButton('viewOurProgress', 1957, 1720, 3.22),
    },
  },
  mobile: {
    background: {
      src: '/images/backgrounds/exterior-mobile.webp',
      width: 2276,
      height: 4553,
    },
    // Mobile screens vary too much in shape for a title locked to the photo,
    // so the title is a regular banner instead (see Exterior.css).
    title: null,
    buttons: {
      donateNow: placeButton('donateNow', 433, 2384, 2.32),
      contactUs: placeButton('contactUs', 1859, 2392, 2.35),
      viewOurProgress: placeButton('viewOurProgress', 1138, 2640, 3.82),
    },
  },
}
