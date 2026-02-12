package nz.net.pseudonet.gallerygsd;

import android.os.Bundle;
import android.graphics.drawable.AnimationDrawable;
import android.view.View;
import android.view.Window;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Start the splash animation when activity is created
        try {
            Window window = getWindow();
            View decorView = window.getDecorView();
            AnimationDrawable splashAnimation = (AnimationDrawable) decorView.getBackground();
            if (splashAnimation != null) {
                splashAnimation.start();
            }
        } catch (Exception e) {
            // Animation not available, continue normally
        }
    }
}
