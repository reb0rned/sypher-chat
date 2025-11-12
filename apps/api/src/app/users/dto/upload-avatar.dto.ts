import { IsString, IsUrl } from "class-validator";

export class uploadAvatarDto {
  @IsString()
  @IsUrl({}, { message: 'avatarUrl must be a valid URL' })
  avatarUrl: string
}