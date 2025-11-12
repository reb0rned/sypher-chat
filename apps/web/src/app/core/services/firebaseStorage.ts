import { Injectable } from "@angular/core";
import { firebaseStorage } from "../../firebase.config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

@Injectable({
  providedIn: 'root'
})
export class FirebaseStorageService {

  constructor() {}

  async uploadAvatar(file: File): Promise<string> {
    const filePath = `avatars/${Date.now()}_${file.name}`;
    const storageRef = ref(firebaseStorage, filePath);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }
}
