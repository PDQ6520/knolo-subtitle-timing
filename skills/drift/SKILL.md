# Linear subtitle drift

Use this example when the residual grows at a constant rate. Reference starts [1000, 3000, 5000, 7000, 9000] and candidate starts [1000, 3040, 5080, 7120, 9160] are in milliseconds. The first pair coincides. The last pair differs by 160 ms. Candidate intervals are 1.02 times the reference intervals. A global offset would misalign at least one end. For this exact example map each candidate endpoint t to round(1000 + (t - 1000) / 1.02). Check intermediate anchors and confirm the program cut matches before changing real subtitle timing.
