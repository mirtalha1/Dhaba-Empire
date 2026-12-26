// The roznamcha: a line for how each day was, picked by the day so a page always reads the same. From the first game.
import type { Weather } from '../rules/weather.ts';

export const SKY_LINES: Record<Weather, readonly string[]> = {
  clear: ['An ordinary day. Those are the ones that pay for the roof.', 'Clear sky, dry road, and nobody in a hurry to be anywhere.', 'Nothing special about the weather, and nobody complained about it. That is as good as it gets.', 'The mountains were out this morning. By ten the trucks had covered them up again.', 'Washed the glasses three times, and still found a straw in the sugar.'],
  rain: ['It rained. Everybody came in for five minutes and stayed for two cups.', 'The road was a canal by noon. A motorcycle went past with a bow wave.', 'The drain by the bus adda gave up again. Three boys were sailing a chappal in it.', 'Rain all day. The milk came late, on a bicycle, under a fertilizer bag.'],
  fog: ['Fog so thick that I heard the bus stop, and never saw it.', 'Fog. Everybody held the glass with both hands before they drank from it.', 'The trucks crept past with a boy walking in front of each, holding a torch.', 'Could not see the railway line until noon. The trains were late, and nobody was surprised.', 'Fog again. Somebody asked me if this was Kharian. I gave him a cup and the bad news.'],
  heat: ['So hot that the crows were walking.', 'Nobody wanted to stand near the stove, and I was one of them.', 'The road shook in the heat. The tar came up on people’s chappals.', 'Every single person said that it was hot. I said yes forty times.'],
  dust: ['A dust storm. It came in through the keyhole.', 'Brown sky at noon. I found sand in the sugar, the salt and one ear.', 'The wind took somebody’s cap towards Gujrat. It has not come back.', 'We ate dust all day, and in the evening I washed every glass again.'],
};
