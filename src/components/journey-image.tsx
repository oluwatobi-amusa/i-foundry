type JourneyImageProps = {
  images: readonly { src: string; alt: string }[];
  active: number;
};

export function JourneyImage({ images, active }: JourneyImageProps) {
  return (
    <figure className="story-visual journey-stage-image">
      <div
        className="journey-image-track"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {images.map(({ src, alt }, index) => (
          <img key={src} src={src} alt={index === active ? alt : ""}
            aria-hidden={index !== active} draggable={false} />
        ))}
      </div>
    </figure>
  );
}
