   10 MODE 7
   20 HIMEM=&5C00
   30 PRINT "PRESS SPACE TO KICK OFF"
   40 REPEAT UNTIL GET=32
   50 S%=RND(-TIME)
   60 PROCfixture(0)
   70 PROCmatch(H$,H%,V$,V%)
   80 *FX15,1
   90 REPEAT UNTIL GET=32
  100 CLS:PROCscore(5)
  110 FOR F%=1 TO 10
  120 PROCfixture(F%)
  130 PROCkickoff
  140 FOR M%=1 TO 90
  150 IF FNscored(H%) A%=A%+1
  160 IF FNscored(V%) B%=B%+1
  170 NEXT
  180 PROCscore(F%+(F%<6))
  190 NEXT
  200 END
  210 DEF PROCmatch(H$,H%,V$,V%)
  220 CLS
  230 PROCkickoff
  240 R%=4
  250 PROCscore(2)
  260 FOR M%=1 TO 90
  270 T%=TIME
  280 PRINT TAB(0,0);"MINUTE ";M%
  290 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  300 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  310 REPEAT UNTIL TIME>=T%+50
  320 NEXT
  330 PRINT TAB(0,0);"FULL TIME"
  340 ENDPROC
  350 DEF PROCkickoff
  360 A%=0:B%=0:K%=30*(H%+V%)
  370 ENDPROC
  380 DEF FNscored(N%)=RND(K%)<=N%
  390 DEF PROCgoal(C$)
  400 PRINT TAB(0,R%);M%;" ";C$
  410 R%=R%+1
  420 PROCscore(2)
  430 ENDPROC
  440 DEF PROCscore(Y%)
  450 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  460 ENDPROC
  470 DEF PROCfixture(F%)
  480 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  490 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  500 ENDPROC
  510 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  520 DEF FNname
  530 LOCAL I%,N$
  540 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  550 =N$
