How the barista's head is made (folder paths in the scripts are /tmp/cn; three and playwright-core installed there):
1. dump.cjs writes the old heads as json; ict.py reads the ICT face model (github.com/ICT-VGL/ICT-FaceKit, MIT); front.py, side.py, det.py find matching points on both (MediaPipe face landmarker).
2. reg.py barista lays the fine head onto the old one, so it keeps the old picture's layout and bones.
3. build.py barista barista 45 .5 .5 browDown_L=.8 browDown_R=.8 browOuterUp_L=.45 browOuterUp_R=.45 eyeSquint_L=.6 eyeSquint_R=.6 eyeBlink_L=.2 eyeBlink_R=.2 mouthSmile_L=.22 mouthSmile_R=.22 mouthPress_L=.3 mouthPress_R=.3
   45 = which invented face, .5 = how much of it (0 = his own old shape, only finer), .5 = hair volume.
4. paint_barista.py OLD_HEAD.jpg NEW_HEAD.jpg calms the skin in the picture.
The invented faces are random mixes of the model's 100 shape directions: no real person.
For a client on the body `customer` (open neck): build.py customer NAME SEED .7 0 writes models/NAME_face.bin; low on the neck his own old skin takes over. Call fineHead AFTER the outfit is put on, because the outfit builds the throat from the old neck.
