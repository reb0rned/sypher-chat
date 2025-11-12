import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { environment } from '../environments/environment';

const firebaseConfig = environment.FIREBASE_CONFIG;

const app = initializeApp(firebaseConfig);
export const firebaseStorage = getStorage(app);