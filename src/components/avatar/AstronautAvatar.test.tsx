import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AstronautAvatar } from './AstronautAvatar';

describe('AstronautAvatar SVG Bileşeni', () => {
  it('kaşif adı ve seçili renk temasıyla erişilebilir SVG render eder', () => {
    render(
      <AstronautAvatar
        name="Defne"
        size="lg"
        avatar={{
          baseId: 'astronaut-violet',
          helmetId: 'helmet-star',
          suitId: 'suit-captain',
          companionId: 'robo-dog',
        }}
      />
    );

    expect(
      screen.getByRole('img', { name: /Defne astronot avatarı \(Nebula Moru\)/i })
    ).toBeInTheDocument();
  });
});
