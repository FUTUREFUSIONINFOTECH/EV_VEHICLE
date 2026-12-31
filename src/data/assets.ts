// Static ES imports ensure Vite bundles every EV asset cleanly for both
// AI Studio deployments and GitHub Pages subpath hosting.

// Two Wheelers
import olaS1ProImg from '../assets/images/ev_ola_s1_pro_v2_1798703581046.jpg';
import ather450xImg from '../assets/images/ev_ather_450x_1798703554803.jpg';
import tvsIqubeStImg from '../assets/images/ev_tvs_iqube_st_1798703555890.jpg';
import bajajChetakImg from '../assets/images/ev_bajaj_chetak_1798703555310.jpg';
import heroVidaV2Img from '../assets/images/ev_hero_vida_v2_1798703555552.jpg';
import riverIndieImg from '../assets/images/ev_river_indie_1798703554885.jpg';
import ultravioletteF77Img from '../assets/images/ev_ultraviolette_f77_1798703556247.jpg';
import revoltRv400Img from '../assets/images/ev_revolt_rv400_1798703556170.jpg';

// Three Wheelers
import mahindraTreoImg from '../assets/images/ev_mahindra_treo_1798703580948.jpg';
import bajajGogoImg from '../assets/images/ev_bajaj_gogo_1798703581477.jpg';
import piaggioApeImg from '../assets/images/ev_piaggio_ape_1798703581619.jpg';
import eulerHiloadImg from '../assets/images/ev_euler_hiload_1798703582192.jpg';
import montraSuperAutoImg from '../assets/images/ev_montra_super_auto_1798703582379.jpg';

// Four Wheelers
import tataNexonImg from '../assets/images/ev_tata_nexon_real_1798719860796.jpg';
import tataCurvvImg from '../assets/images/ev_tata_curvv_1798703581740.jpg';
import mgWindsorImg from '../assets/images/ev_mg_windsor_1798703582463.jpg';
import mahindraBe6Img from '../assets/images/ev_mahindra_be6_1798703601367.jpg';
import bydAtto3Img from '../assets/images/ev_byd_atto3_1798703601396.jpg';
import hyundaiCretaImg from '../assets/images/ev_hyundai_creta_real_1798719859658.jpg';
import teslaModelYImg from '../assets/images/ev_tesla_model_y_1798703602328.jpg';

// Commercial Vehicles
import tataAceImg from '../assets/images/ev_tata_ace_1798703601913.jpg';
import mahindraZeoImg from '../assets/images/ev_mahindra_zeo_1798703602865.jpg';
import switchIev4Img from '../assets/images/ev_switch_iev4_1798703602815.jpg';

// Passenger Vehicles
import tataStarbusImg from '../assets/images/ev_tata_starbus_1798703603184.jpg';
import olectraK9Img from '../assets/images/ev_olectra_k9_1798703646543.jpg';

// Special Purpose Vehicles
import mahindraTractorImg from '../assets/images/ev_mahindra_tractor_1798703667673.jpg';
import godrejForkliftImg from '../assets/images/ev_godrej_forklift_1798703668714.jpg';

// EV Components & Accessories (unique studio photos)
import acWallboxChargerImg from '../assets/images/ev_ac_wallbox_charger_1798703669610.jpg';
import helmetImg from '../assets/images/ev_motorcycle_helmet_real_1798719861875.jpg';
import phoneMountImg from '../assets/images/handlebar_phone_mount_1798700460266.jpg';
import sideMirrorImg from '../assets/images/handlebar_mirror_1798700460503.jpg';
import ledLightsImg from '../assets/images/led_safety_lights_1798700442346.jpg';
import toolKitImg from '../assets/images/ev_roadside_toolkit_real_1798719862248.jpg';
import tyreInflatorImg from '../assets/images/ev_digital_inflator_real_1798719862681.jpg';
import ridingGlovesImg from '../assets/images/ev_riding_gloves_real_1798719862190.jpg';
import securityLockImg from '../assets/images/combo_cable_lock_1798700459393.jpg';

export const STUDIO_IMAGES = {
  heroEv: mahindraBe6Img,
  twoWheeler: olaS1ProImg,
  threeWheeler: mahindraTreoImg,
  fourWheeler: tataNexonImg,
  commercial: tataAceImg,
  passenger: tataStarbusImg,
  specialPurpose: mahindraTractorImg,
  accessoriesKit: acWallboxChargerImg,
  serviceWorkshop: godrejForkliftImg,
  // Backward-compatible keys
  heroRoad: mahindraBe6Img,
  mountainTrail: ultravioletteF77Img,
  cityCommuter: tataNexonImg,
  kidsCycle: olaS1ProImg,
  babyCradleTricycle: mahindraTreoImg,
} as const;

export const PRODUCT_IMAGES = {
  // Two Wheelers (8)
  'ev-2w-1': olaS1ProImg,
  'ev-2w-2': ather450xImg,
  'ev-2w-3': tvsIqubeStImg,
  'ev-2w-4': bajajChetakImg,
  'ev-2w-5': heroVidaV2Img,
  'ev-2w-6': riverIndieImg,
  'ev-2w-7': ultravioletteF77Img,
  'ev-2w-8': revoltRv400Img,
  // Three Wheelers (5)
  'ev-3w-1': mahindraTreoImg,
  'ev-3w-2': bajajGogoImg,
  'ev-3w-3': piaggioApeImg,
  'ev-3w-4': eulerHiloadImg,
  'ev-3w-5': montraSuperAutoImg,
  // Four Wheelers (7)
  'ev-4w-1': tataNexonImg,
  'ev-4w-2': tataCurvvImg,
  'ev-4w-3': mgWindsorImg,
  'ev-4w-4': mahindraBe6Img,
  'ev-4w-5': bydAtto3Img,
  'ev-4w-6': hyundaiCretaImg,
  'ev-4w-7': teslaModelYImg,
  // Commercial Vehicles (3)
  'ev-cv-1': tataAceImg,
  'ev-cv-2': mahindraZeoImg,
  'ev-cv-3': switchIev4Img,
  // Passenger Vehicles (2)
  'ev-pv-1': tataStarbusImg,
  'ev-pv-2': olectraK9Img,
  // Special Purpose Vehicles (2)
  'ev-sp-1': mahindraTractorImg,
  'ev-sp-2': godrejForkliftImg,
  // EV Components & Accessories (9)
  'ev-ac-1': acWallboxChargerImg,
  'ev-ac-2': helmetImg,
  'ev-ac-3': phoneMountImg,
  'ev-ac-4': sideMirrorImg,
  'ev-ac-5': ledLightsImg,
  'ev-ac-6': toolKitImg,
  'ev-ac-7': tyreInflatorImg,
  'ev-ac-8': ridingGlovesImg,
  'ev-ac-9': securityLockImg,
} as const;

export const GALLERY_PRESETS: { id: string; label: string; src: string }[] = [
  { id: 'ola', label: 'Electric Scooter', src: olaS1ProImg },
  { id: 'f77', label: 'Sport E-Motorcycle', src: ultravioletteF77Img },
  { id: 'auto', label: 'Passenger E-Auto', src: mahindraTreoImg },
  { id: 'cargo-auto', label: 'Cargo E-Auto', src: eulerHiloadImg },
  { id: 'nexon', label: 'Compact E-SUV', src: tataNexonImg },
  { id: 'be6', label: 'Coupe E-SUV', src: mahindraBe6Img },
  { id: 'tesla', label: 'Fastback EV', src: teslaModelYImg },
  { id: 'ace', label: 'Mini E-Truck', src: tataAceImg },
  { id: 'bus', label: 'City E-Bus', src: tataStarbusImg },
  { id: 'tractor', label: 'Electric Tractor', src: mahindraTractorImg },
  { id: 'forklift', label: 'Electric Forklift', src: godrejForkliftImg },
  { id: 'charger', label: 'AC Wallbox Charger', src: acWallboxChargerImg },
];
