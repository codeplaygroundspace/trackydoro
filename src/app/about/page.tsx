import { TextPage } from '@/components/layouts';

export default function AboutPage() {
  return (
    <TextPage title="About Trackydoro" meta="A pomodoro timer that tracks your focus by project.">
      <h2>What is Trackydoro?</h2>
      <p>
        Trackydoro is a customizable pomodoro timer that works in desktop and mobile browsers. It
        helps you focus on whatever you are working on, such as studying, writing or coding, and
        shows how your time adds up across your projects. It is inspired by the{' '}
        <a href="https://www.pomodorotechnique.com/" target="_blank" rel="noopener noreferrer">
          Pomodoro Technique
        </a>
        , a time management method developed by Francesco Cirillo.
      </p>

      <h2>What is the Pomodoro Technique?</h2>
      <p>
        The Pomodoro Technique was created by Francesco Cirillo as a more productive way to work and
        study. It uses a timer to break work into intervals, traditionally 25 minutes long,
        separated by short breaks. Each interval is called a pomodoro, from the Italian word for
        tomato, after the tomato-shaped kitchen timer Cirillo used as a university student (
        <a
          href="https://en.wikipedia.org/wiki/Pomodoro_Technique"
          target="_blank"
          rel="noopener noreferrer"
        >
          Wikipedia
        </a>
        ).
      </p>

      <h2>How to use it</h2>
      <ol>
        <li>Add a project and set a daily target, for example 1h 30m.</li>
        <li>Pick the project on the timer.</li>
        <li>Start the timer and focus for 25 minutes.</li>
        <li>Take a 5 minute break when it ends.</li>
        <li>Repeat, and check Analytics to see your week.</li>
      </ol>
    </TextPage>
  );
}
