#!/bin/sh
# sh people.sh ROCKETBOX_DIR OUT_MODELS_DIR : the five figures, each with a small lasting expression
d=$(dirname "$0"); go(){ python3 "$d/slim.py" "$1/$2.glb" "$3" "$4"; }
go "$1" male-adult-08   "$2/fam_dad.glb"  '{"HB_07_MouthSmile":0.45,"AU_06_CheekRaiser":0.35}'
go "$1" female-adult-05 "$2/fam_mum.glb"  '{"HB_07_MouthSmile":0.4,"AU_06_CheekRaiser":0.2}'
go "$1" female-child-01 "$2/fam_girl.glb" '{"HB_07_MouthSmile":0.45,"AU_06_CheekRaiser":0.2}'
go "$1" male-child-01   "$2/fam_boy.glb"  '{"HB_07_MouthSmile":0.35,"AU_01_InnerBrowRaiser":0.3}'
go "$1" male-child-02   "$2/fam_boy2.glb" '{"HB_07_MouthSmile":0.3,"AU_06_CheekRaiser":0.15}'
