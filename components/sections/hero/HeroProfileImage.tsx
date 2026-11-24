import Image from "next/image";

type HeroProfileImageProps = {
  imageUrl: string;
  imageName: string;
};

export function HeroProfileImage({
  imageUrl,
  imageName,
}: HeroProfileImageProps) {
  if (!imageUrl) return null;

  return (
    <div className="flex justify-center md:justify-end">
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-96 md:h-96">
        <Image
          src={imageUrl}
          alt={imageName || "Profile Image"}
          fill
          unoptimized
          className="object-cover relative z-10"
        />
      </div>
    </div>
  );
}
