# Uniform subtitle offset

Use this example for a delay shared by all matched cues. Subtract reference start from candidate start in milliseconds. For reference starts [1000, 3000, 5000, 7000, 9000] and candidate starts [1240, 3240, 5240, 7240, 9240] each residual is +240. Advance both endpoints of every candidate cue by 240 ms. Check the first and last residual after correction. Stop if a start would become negative or if a duration changes. Equal start times alone cannot establish that the lines are translations.
